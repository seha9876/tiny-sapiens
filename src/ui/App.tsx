import { getCalendar } from '../core';
import { AchievementToast } from './components/AchievementToast';
import { HelpSheet } from './components/HelpSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { EndScreen } from './screens/EndScreen';
import { GameScreen } from './screens/GameScreen';
import { TitleScreen } from './screens/TitleScreen';
import { game, screen } from './store';

export function App() {
  const s = game.value;
  const season = s ? getCalendar(s.week).season : 'spring';
  const current = screen.value;
  return (
    <div class="app" data-season={season}>
      {current === 'title' ? <TitleScreen /> : current === 'game' ? <GameScreen /> : <EndScreen />}
      <SettingsSheet />
      <HelpSheet />
      <AchievementToast />
    </div>
  );
}
