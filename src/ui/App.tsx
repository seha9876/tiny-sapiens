import { useEffect, useLayoutEffect } from 'preact/hooks';
import { getCalendar } from '../core';
import { pickAmbience, setAmbience } from './audio/ambience';
import { ToastHost } from './components/ToastHost';
import { HelpSheet } from './components/HelpSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { EndScreen } from './screens/EndScreen';
import { GameScreen } from './screens/GameScreen';
import { TitleScreen } from './screens/TitleScreen';
import { handleKey } from './keyboard';
import { game, screen, settings } from './store';

export function App() {
  const s = game.value;
  const season = s ? getCalendar(s.week).season : 'spring';
  const current = screen.value;
  const { sound, ambience, volume } = settings.value;
  const scape = s && current === 'game' && sound && ambience && volume > 0 ? pickAmbience(season, s.weather) : null;
  useEffect(() => setAmbience(scape), [scape]);
  // 画面が変わったら、いちばん上から見せる
  useLayoutEffect(() => window.scrollTo(0, 0), [current]);
  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);
  return (
    <div class="app" data-season={season}>
      {current === 'title' ? <TitleScreen /> : current === 'game' ? <GameScreen /> : <EndScreen />}
      <SettingsSheet />
      <HelpSheet />
      <ToastHost />
    </div>
  );
}
