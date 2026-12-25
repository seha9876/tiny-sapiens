// 効果音。素材は使わず WebAudio で合成する（太鼓・木片・石・骨の笛）。
// 鳴らせない環境でも、呼び出し側は気にしなくてよい（例外を投げない）。

import { buzz } from './haptics';

export type SoundId =
  | 'tap' | 'select' | 'turn' | 'gather' | 'craft' | 'hunt_wait' | 'hunt_win' | 'hunt_miss'
  | 'hurt' | 'death' | 'birth' | 'event' | 'good' | 'bad' | 'research' | 'build'
  | 'blessing' | 'quest' | 'legend' | 'achievement' | 'win' | 'lose' | 'season';

export interface Audio {
  ctx: AudioContext;
  master: GainNode;
  noise: AudioBuffer;
}

/** 1 つの音の部品。at は鳴り始めの時刻（AudioContext の秒） */
type Voice = (a: Audio, at: number) => void;

/** 全体の音量の上限（volume=1 のとき） */
const MASTER_LEVEL = 0.9;

let enabled = true;
let volume = 0.6;
let audio: Audio | null = null;

export function setSoundOptions(o: { enabled: boolean; volume: number }): void {
  enabled = o.enabled;
  volume = Number.isFinite(o.volume) ? Math.min(1, Math.max(0, o.volume)) : 0;
  if (audio) audio.master.gain.value = volume * MASTER_LEVEL;
}

/** 出力を用意する。操作の中から呼ぶこと */
export function ensureAudioOutput(): Audio | null {
  try {
    audio ??= createAudio();
    if (audio && audio.ctx.state !== 'running') void audio.ctx.resume().catch(() => {});
    return audio;
  } catch {
    return null;
  }
}

// ---- 部品 ----

/** 音量の包絡線（すぐ立ち上がり、指数的に消える）を通して出力につなぐ */
function envelope(a: Audio, at: number, dur: number, peak: number, attack = 0.004): GainNode {
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  g.connect(a.master);
  return g;
}

function tone(a: Audio, at: number, type: OscillatorType, freq: number, dur: number, out: AudioNode): OscillatorNode {
  const osc = a.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  osc.connect(out);
  osc.start(at);
  osc.stop(at + dur + 0.02);
  return osc;
}

/** フィルタを通した短いノイズ */
function noise(t: number, dur: number, freq: number, peak: number, type: BiquadFilterType = 'bandpass', q = 1): Voice {
  return (a, at) => {
    const src = a.ctx.createBufferSource();
    src.buffer = a.noise;
    const filter = a.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    src.connect(filter);
    filter.connect(envelope(a, at + t, dur, peak));
    src.start(at + t);
    src.stop(at + t + dur + 0.02);
  };
}

/** 太鼓: 下がるサイン波＋皮を打つノイズ */
function drum(t: number, freq: number, dur = 0.25, peak = 0.6): Voice {
  return (a, at) => {
    const osc = tone(a, at + t, 'sine', freq * 1.8, dur, envelope(a, at + t, dur, peak));
    osc.frequency.exponentialRampToValueAtTime(freq * 0.7, at + t + dur);
    noise(t, 0.04, freq * 6, peak * 0.3, 'lowpass')(a, at);
  };
}

/** 木片を打つ音 */
function wood(t: number, freq: number, peak = 0.35): Voice {
  return (a, at) => {
    tone(a, at + t, 'triangle', freq, 0.07, envelope(a, at + t, 0.07, peak, 0.002));
    noise(t, 0.03, freq * 2, peak * 0.6, 'bandpass', 4)(a, at);
  };
}

/** 石を打つ音: 高く硬いノイズと、割り切れない倍音 */
function stone(t: number, freq = 2400, peak = 0.3): Voice {
  return (a, at) => {
    noise(t, 0.05, freq, peak, 'bandpass', 6)(a, at);
    tone(a, at + t, 'sine', freq * 1.37, 0.05, envelope(a, at + t, 0.05, peak * 0.4, 0.002));
  };
}

/** 骨の笛: サイン波＋弱いビブラートと息の音。bend は終わりの音程の倍率 */
function flute(t: number, freq: number, dur: number, peak = 0.25, bend = 1): Voice {
  return (a, at) => {
    const start = at + t;
    const out = envelope(a, start, dur, peak, Math.min(0.05, dur / 3));
    const osc = tone(a, start, 'sine', freq, dur, out);
    if (bend !== 1) osc.frequency.exponentialRampToValueAtTime(freq * bend, start + dur);
    const depth = a.ctx.createGain();
    depth.gain.value = freq * 0.008;
    depth.connect(osc.frequency);
    tone(a, start, 'sine', 5.5, dur, depth);
    noise(t, dur * 0.8, freq * 2, peak * 0.12, 'bandpass', 8)(a, at);
  };
}

/** 笛で順に吹く */
function melody(t: number, step: number, notes: number[], dur: number, peak = 0.22): Voice[] {
  return notes.map((f, i) => flute(t + i * step, f, dur, peak));
}

// ---- 音の定義（五音音階: ド レ ミ ソ ラ） ----

const C4 = 261.6, D4 = 293.7, E4 = 329.6, G4 = 392, A4 = 440;
const C5 = 523.3, D5 = 587.3, E5 = 659.3, G5 = 784, A5 = 880, C6 = 1046.5;

const SOUNDS: Record<SoundId, Voice[]> = {
  tap: [wood(0, 900, 0.35)],
  select: [wood(0, 700, 0.25), wood(0.06, 1050, 0.2)],
  turn: [drum(0, 90, 0.3), drum(0.16, 120, 0.25, 0.4)],
  gather: [noise(0, 0.12, 3200, 0.2), noise(0.1, 0.12, 2400, 0.18), wood(0.2, 620, 0.2)],
  craft: [stone(0), stone(0.13, 2800), wood(0.27, 500)],
  hunt_wait: [drum(0, 70, 0.18, 0.45), drum(0.22, 70, 0.18, 0.3)],
  hunt_win: [drum(0, 100), drum(0.12, 140), ...melody(0.2, 0.1, [G4, C5, E5], 0.25)],
  hunt_miss: [noise(0, 0.2, 1200, 0.25), flute(0.1, A4, 0.35, 0.2, 0.75)],
  hurt: [drum(0, 110, 0.15, 0.55), noise(0, 0.12, 800, 0.35)],
  death: [drum(0, 55, 0.5, 0.5), flute(0.05, E4, 0.3, 0.2), flute(0.28, C4, 0.3, 0.2, 0.92)],
  birth: melody(0, 0.11, [E5, G5, C6], 0.22, 0.18),
  event: [drum(0, 100, 0.2, 0.4), flute(0.08, D5, 0.18), flute(0.24, A4, 0.3)],
  good: melody(0, 0.09, [C5, E5, G5], 0.2),
  bad: [drum(0, 65, 0.3, 0.4), ...melody(0.02, 0.16, [D4, C4], 0.3)],
  research: [stone(0, 3200, 0.2), ...melody(0.08, 0.08, [A4, C5, D5, A5], 0.2, 0.18)],
  build: [wood(0, 420), wood(0.14, 420), drum(0.3, 90, 0.25)],
  blessing: [
    drum(0, 60, 0.9, 0.35),
    ...melody(0, 0.22, [C5, E5, G5, A5], 0.7, 0.18),
    flute(0.9, C6, 1, 0.2),
    flute(0.9, G5, 1, 0.14),
  ],
  quest: [wood(0, 800), ...melody(0.08, 0.12, [G4, A4, D5], 0.24)],
  legend: [
    drum(0, 80, 0.4),
    drum(0.3, 80, 0.4),
    ...melody(0.15, 0.2, [A4, C5, E5, D5], 0.4),
    flute(0.95, A5, 0.9, 0.22),
    drum(0.95, 60, 0.8, 0.45),
  ],
  achievement: [stone(0, 3000, 0.2), ...melody(0.05, 0.08, [C5, G5, C6], 0.3)],
  win: [
    drum(0, 100),
    drum(0.18, 100),
    drum(0.36, 140),
    ...melody(0.4, 0.16, [C5, D5, E5, G5, A5], 0.3),
    flute(1.2, C6, 0.7, 0.22),
    flute(1.2, E5, 0.7, 0.15),
    drum(1.2, 80, 0.6),
  ],
  lose: [drum(0, 60, 0.7, 0.45), ...melody(0.1, 0.35, [A4, G4, E4, C4], 0.55, 0.2), drum(1.25, 50, 0.7, 0.35)],
  season: [noise(0, 0.5, 600, 0.12, 'lowpass'), ...melody(0.05, 0.16, [G4, D5], 0.3, 0.18)],
};

// ---- 再生 ----

function createAudio(): Audio | null {
  const Ctor =
    globalThis.AudioContext ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  const ctx = new Ctor();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.ratio.value = 6;
  compressor.connect(ctx.destination);
  const master = ctx.createGain();
  master.gain.value = volume * MASTER_LEVEL;
  master.connect(compressor);
  // ノイズは 1 秒ぶんを作って使い回す
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return { ctx, master, noise: buffer };
}

function schedule(a: Audio, id: SoundId): void {
  const at = a.ctx.currentTime + 0.01;
  for (const voice of SOUNDS[id]) voice(a, at);
}

export function playSound(id: SoundId): void {
  if (!globalThis.document?.hidden) buzz(id);
  try {
    if (!enabled || volume <= 0) return;
    if (globalThis.document?.hidden) return;
    audio ??= createAudio();
    if (!audio) return;
    const a = audio;
    if (a.ctx.state === 'running') {
      schedule(a, id);
      return;
    }
    // 止まっていれば再開してから鳴らす。再開が遅れたら（操作待ちなど）、古い音はまとめて鳴らさない
    const requested = Date.now();
    a.ctx
      .resume()
      .then(() => {
        if (enabled && Date.now() - requested < 300) schedule(a, id);
      })
      .catch(() => {});
  } catch {
    // 音が出なくてもゲームは続ける
  }
}
