import { AssignPanel } from '../components/AssignPanel';
import { BlessingSheet } from '../components/BlessingSheet';
import { CampSheet } from '../components/CampSheet';
import { CaveSheet } from '../components/CaveSheet';
import { ChronicleSheet } from '../components/ChronicleSheet';
import { EventChoiceSheet } from '../components/EventChoiceSheet';
import { InventionSheet } from '../components/InventionSheet';
import { MemberSheet } from '../components/MemberSheet';
import { NamedSheet } from '../components/NamedSheet';
import { QuestStrip } from '../components/QuestStrip';
import { RegionSheet } from '../components/RegionSheet';
import { ResultSheet } from '../components/ResultSheet';
import { BerryGame } from '../components/BerryGame';
import { TrackGame } from '../components/TrackGame';
import { KnapGame } from '../components/KnapGame';
import { SpearGame } from '../components/SpearGame';
import { StatusBar } from '../components/StatusBar';
import { TalentSheet } from '../components/TalentSheet';
import { TribesSheet } from '../components/TribesSheet';
import { TurnPlayback } from '../components/TurnPlayback';
import { TribeView } from '../components/TribeView';
import { WinterBanner } from '../components/WinterBanner';

export function GameScreen() {
  return (
    <div class="game">
      <StatusBar />
      <WinterBanner />
      <QuestStrip />
      <TribeView />
      <AssignPanel />
      <InventionSheet />
      <RegionSheet />
      <NamedSheet />
      <MemberSheet />
      <ChronicleSheet />
      <TribesSheet />
      <CampSheet />
      <CaveSheet />
      <BlessingSheet />
      <TalentSheet />
      <EventChoiceSheet />
      <ResultSheet />
      <SpearGame />
      <BerryGame />
      <KnapGame />
      <TrackGame />
      <TurnPlayback />
    </div>
  );
}
