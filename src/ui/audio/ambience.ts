// 環境音（風・虫の声・雨）。効果音と同じく、素材を使わず WebAudio で合成する。
import type { SeasonId, WeatherId } from '../../core';
import { ensureAudioOutput, type Audio } from './sound';

export type AmbienceId = 'breeze' | 'crickets' | 'autumn_wind' | 'winter_wind' | 'rain' | 'storm';

export function pickAmbience(season: SeasonId, weather: WeatherId): AmbienceId {
  if (weather === 'storm') return 'storm';
  if (weather === 'rain') return 'rain';
  if (season === 'winter') return 'winter_wind';
  if (season === 'summer') return 'crickets';
  return season === 'autumn' ? 'autumn_wind' : 'breeze';
}

/** 風や雨: ノイズをフィルタに通し、ゆっくり強弱をつける */
interface NoiseLayer {
  type: BiquadFilterType;
  freq: number;
  q: number;
  level: number;
  /** 強弱の速さ（Hz）と深さ（0〜1） */
  sway: number;
  depth: number;
}

const NOISE: Record<AmbienceId, NoiseLayer[]> = {
  breeze: [{ type: 'lowpass', freq: 420, q: 0.5, level: 0.24, sway: 0.11, depth: 0.6 }],
  crickets: [{ type: 'lowpass', freq: 320, q: 0.5, level: 0.12, sway: 0.09, depth: 0.5 }],
  autumn_wind: [{ type: 'bandpass', freq: 380, q: 0.8, level: 0.3, sway: 0.14, depth: 0.7 }],
  winter_wind: [
    { type: 'bandpass', freq: 520, q: 2.5, level: 0.4, sway: 0.13, depth: 0.8 },
    { type: 'lowpass', freq: 240, q: 0.5, level: 0.24, sway: 0.07, depth: 0.5 },
  ],
  rain: [{ type: 'highpass', freq: 1800, q: 0.4, level: 0.07, sway: 0.2, depth: 0.2 }],
  storm: [
    { type: 'highpass', freq: 1400, q: 0.4, level: 0.08, sway: 0.25, depth: 0.35 },
    { type: 'bandpass', freq: 300, q: 1, level: 0.36, sway: 0.17, depth: 0.8 },
  ],
};

/** 切り替わりの長さ（秒） */
const FADE = 1.5;

let current: { id: AmbienceId; gain: GainNode; stop: () => void } | null = null;

/** 環境音をひとつ鳴らし始める（setAmbience から使う。音量の確認のために公開している） */
export function startAmbience(a: Audio, id: AmbienceId) {
  const now = a.ctx.currentTime;
  const gain = a.ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(1, now + FADE);
  gain.connect(a.master);
  const sources: AudioScheduledSourceNode[] = [];
  const lfo = (freq: number, depth: number, target: AudioParam, type: OscillatorType = 'sine') => {
    const osc = a.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = a.ctx.createGain();
    g.gain.value = depth;
    osc.connect(g);
    g.connect(target);
    osc.start();
    sources.push(osc);
  };
  for (const n of NOISE[id]) {
    const src = a.ctx.createBufferSource();
    src.buffer = a.noise;
    src.loop = true;
    const filter = a.ctx.createBiquadFilter();
    filter.type = n.type;
    filter.frequency.value = n.freq;
    filter.Q.value = n.q;
    const level = a.ctx.createGain();
    level.gain.value = n.level;
    lfo(n.sway, n.level * n.depth, level.gain);
    if (n.type === 'bandpass') lfo(n.sway * 0.7, n.freq * 0.3, filter.frequency);
    src.connect(filter);
    filter.connect(level);
    level.connect(gain);
    src.start();
    sources.push(src);
  }
  if (id === 'crickets' || id === 'autumn_wind') {
    // 虫の声: 高い音を、細かくふるわせ、ゆっくり鳴いたり休んだりさせる
    for (const [freq, trill, pause] of [[4300, 23, 0.31], [3700, 19, 0.23]] as const) {
      const osc = a.ctx.createOscillator();
      osc.frequency.value = freq;
      const inner = a.ctx.createGain();
      inner.gain.value = 0.5;
      lfo(trill, 0.5, inner.gain);
      const outer = a.ctx.createGain();
      const peak = id === 'crickets' ? 0.014 : 0.007;
      outer.gain.value = peak;
      lfo(pause, peak, outer.gain);
      osc.connect(inner);
      inner.connect(outer);
      outer.connect(gain);
      osc.start();
      sources.push(osc);
    }
  }
  return {
    id,
    gain,
    stop: () => {
      const t = a.ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + FADE);
      for (const s of sources) s.stop(t + FADE + 0.05);
      setTimeout(() => gain.disconnect(), (FADE + 0.2) * 1000);
    },
  };
}

/** 環境音を切り替える。null なら止める */
export function setAmbience(id: AmbienceId | null): void {
  try {
    if ((current?.id ?? null) === id) return;
    current?.stop();
    current = null;
    if (!id) return;
    const a = ensureAudioOutput();
    if (a) current = startAmbience(a, id);
  } catch {
    // 音が出なくてもゲームは続ける
  }
}

// 画面を見ていないあいだは、鳴らし続けない
globalThis.document?.addEventListener('visibilitychange', () => {
  if (!current) return;
  const ctx = current.gain.context as AudioContext;
  void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
});
