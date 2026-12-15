import { AssignPanel } from '../components/AssignPanel';
import { ChronicleSheet } from '../components/ChronicleSheet';
import { EventChoiceSheet } from '../components/EventChoiceSheet';
import { InventionSheet } from '../components/InventionSheet';
import { MemberSheet } from '../components/MemberSheet';
import { NamedSheet } from '../components/NamedSheet';
import { RegionSheet } from '../components/RegionSheet';
import { ResultSheet } from '../components/ResultSheet';
import { StatusBar } from '../components/StatusBar';
import { TribesSheet } from '../components/TribesSheet';
import { TurnPlayback } from '../components/TurnPlayback';
import { TribeView } from '../components/TribeView';
import { WinterBanner } from '../components/WinterBanner';

export function GameScreen() {
  return (
    <div class="game">
      <StatusBar />
      <WinterBanner />
      <TribeView />
      <AssignPanel />
      <InventionSheet />
      <RegionSheet />
      <NamedSheet />
      <MemberSheet />
      <ChronicleSheet />
      <TribesSheet />
      <EventChoiceSheet />
      <ResultSheet />
      <TurnPlayback />
    </div>
  );
}
