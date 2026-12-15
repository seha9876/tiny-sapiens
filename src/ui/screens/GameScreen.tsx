import { AssignPanel } from '../components/AssignPanel';
import { ChronicleSheet } from '../components/ChronicleSheet';
import { EventChoiceSheet } from '../components/EventChoiceSheet';
import { InventionSheet } from '../components/InventionSheet';
import { MemberSheet } from '../components/MemberSheet';
import { NamedSheet } from '../components/NamedSheet';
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
      <NamedSheet />
      <MemberSheet />
      <ChronicleSheet />
      <EventChoiceSheet />
      <ResultSheet />
      <TurnPlayback />
    </div>
  );
}
