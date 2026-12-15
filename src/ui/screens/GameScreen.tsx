import { AssignPanel } from '../components/AssignPanel';
import { InventionSheet } from '../components/InventionSheet';
import { MemberSheet } from '../components/MemberSheet';
import { RegionSheet } from '../components/RegionSheet';
import { ResultSheet } from '../components/ResultSheet';
import { StatusBar } from '../components/StatusBar';
import { TurnPlayback } from '../components/TurnPlayback';
import { TribeView } from '../components/TribeView';

export function GameScreen() {
  return (
    <div class="game">
      <StatusBar />
      <TribeView />
      <AssignPanel />
      <InventionSheet />
      <RegionSheet />
      <MemberSheet />
      <ResultSheet />
      <TurnPlayback />
    </div>
  );
}
