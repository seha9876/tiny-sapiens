import type { ComponentType } from 'preact';
import type { AnimalId, CommandId, MaterialId, WeatherId } from '../../core';
import type { SvgProps } from './svg/base';
import {
  AnimalBear,
  AnimalBoar,
  AnimalDeer,
  AnimalMammoth,
  AnimalRabbit,
  AnimalRhino,
  AnimalSloth,
  AnimalTiger,
  AnimalWolf,
} from './svg/animals';
import { BerryBush, BerryPoison, BerryRipe } from './svg/berries';
import { BgLand } from './svg/lands';
import { BgCave, IconCave } from './svg/cave';
import { BgAutumn, BgSpring, BgSummer, BgWinter } from './svg/backgrounds';
import {
  BlessingAnt,
  BlessingBear,
  BlessingDeer,
  BlessingFlint,
  BlessingMammoth,
  BlessingOwl,
  BlessingRabbit,
  BlessingRaven,
  BlessingRiver,
  BlessingSabre,
  BlessingSquirrel,
  BlessingSun,
  BlessingTree,
  BlessingTurtle,
  BlessingWolf,
} from './svg/blessings';
import {
  IconChronicle,
  IconCraft,
  IconFood,
  IconGather,
  IconHunt,
  IconCamp,
  IconBlessing,
  IconQuest,
  IconSettings,
  IconHelp,
  IconAuto,
  IconFast,
  IconLegend,
  IconCalendar,
  IconShare,
  IconHand,
  IconInvention,
  IconMaterialBone,
  IconMaterialHerb,
  IconMaterialHide,
  IconMigrate,
  IconNamed,
  IconPopulation,
  IconRest,
  IconScout,
  IconTools,
  IconTribe,
  IconTrophy,
  IconWisdom,
} from './svg/icons';
import {
  LegendGreatAntler, LegendMistWolf, LegendStoneBack,
  LegendMountainBear,
  LegendOneEyeTiger,
  LegendWhiteMammoth,
} from './svg/legends';
import { StoneCore } from './svg/stone';
import { MemberAdult, MemberChild, MemberElder } from './svg/members';
import {
  StructureDryingRack,
  StructureFishWeir,
  StructureHerbGarden,
  StructurePlaza,
  StructureStoragePit,
  StructureWatchtower,
  StructureWindbreak,
  StructureWorkshop,
} from './svg/structures';
import {
  WeatherColdsnap,
  WeatherHeat,
  WeatherRain,
  WeatherSnow,
  WeatherStorm,
  WeatherSunny,
} from './svg/weather';

export type SpriteId =
  | 'member.child'
  | 'member.adult'
  | 'member.elder'
  | `animal.${AnimalId}`
  | 'bg.spring'
  /** 石割りの石。variant は「鋭さの段(0〜3):あやうさ(0〜3)」、割れたら broken */
  | 'stone.core'
  | 'berry.bush'
  | 'berry.ripe'
  | 'berry.poison'
  | 'bg.cave'
  | 'bg.land'
  | 'icon.cave'
  | 'bg.summer'
  | 'bg.autumn'
  | 'bg.winter'
  | `weather.${WeatherId}`
  | 'icon.food'
  | 'icon.tools'
  | 'icon.wisdom'
  | 'icon.population'
  | 'icon.invention'
  | 'icon.migrate'
  | 'icon.named'
  | 'icon.chronicle'
  /** 実績のトロフィー */
  | 'icon.trophy'
  /** 部族の旗。色は Sprite の variant に '#rrggbb' で渡す（部族ごとの色は data/tribes.ts） */
  | 'icon.tribe'
  | `icon.material.${MaterialId}`
  | 'structure.storage_pit'
  | 'structure.drying_rack'
  | 'structure.windbreak'
  | 'structure.watchtower'
  | 'structure.herb_garden'
  | 'structure.workshop'
  | 'structure.plaza'
  | 'structure.fish_weir'
  | 'blessing.mammoth'
  | 'blessing.bear'
  | 'blessing.wolf'
  | 'blessing.rabbit'
  | 'blessing.owl'
  | 'blessing.turtle'
  | 'blessing.squirrel'
  | 'blessing.tree'
  | 'blessing.sun'
  | 'blessing.river'
  | 'blessing.flint'
  | 'blessing.raven'
  | 'blessing.sabre'
  | 'blessing.deer'
  | 'blessing.ant'
  | 'legend.white_mammoth'
  | 'legend.one_eye_tiger'
  | 'legend.mountain_bear'
  | 'legend.great_antler'
  | 'legend.mist_wolf'
  | 'legend.stone_back'
  | 'icon.camp'
  | 'icon.blessing'
  | 'icon.quest'
  | 'icon.settings'
  | 'icon.help'
  | 'icon.auto'
  | 'icon.fast'
  | 'icon.legend'
  | 'icon.calendar'
  | 'icon.share'
  | 'icon.hand'
  | `icon.cmd.${CommandId}`;

export interface SpriteEntry {
  svg: ComponentType<SvgProps>;
  /** PNG に差し替えるときのパス（例: new URL('./png/adult.png', import.meta.url).href） */
  png?: string;
}

export const registry: Record<SpriteId, SpriteEntry> = {
  'stone.core': { svg: StoneCore },
  'member.child': { svg: MemberChild },
  'member.adult': { svg: MemberAdult },
  'member.elder': { svg: MemberElder },
  'animal.rabbit': { svg: AnimalRabbit },
  'animal.deer': { svg: AnimalDeer },
  'animal.boar': { svg: AnimalBoar },
  'animal.wolf': { svg: AnimalWolf },
  'animal.sloth': { svg: AnimalSloth },
  'animal.bear': { svg: AnimalBear },
  'animal.rhino': { svg: AnimalRhino },
  'animal.mammoth': { svg: AnimalMammoth },
  'animal.tiger': { svg: AnimalTiger },
  'bg.spring': { svg: BgSpring },
  'berry.bush': { svg: BerryBush },
  'berry.ripe': { svg: BerryRipe },
  'berry.poison': { svg: BerryPoison },
  'bg.land': { svg: BgLand },
  'bg.cave': { svg: BgCave },
  'icon.cave': { svg: IconCave },
  'bg.summer': { svg: BgSummer },
  'bg.autumn': { svg: BgAutumn },
  'bg.winter': { svg: BgWinter },
  'weather.sunny': { svg: WeatherSunny },
  'weather.rain': { svg: WeatherRain },
  'weather.storm': { svg: WeatherStorm },
  'weather.heat': { svg: WeatherHeat },
  'weather.coldsnap': { svg: WeatherColdsnap },
  'weather.snow': { svg: WeatherSnow },
  'icon.food': { svg: IconFood },
  'icon.tools': { svg: IconTools },
  'icon.wisdom': { svg: IconWisdom },
  'icon.population': { svg: IconPopulation },
  'icon.invention': { svg: IconInvention },
  'icon.migrate': { svg: IconMigrate },
  'icon.named': { svg: IconNamed },
  'icon.chronicle': { svg: IconChronicle },
  'icon.tribe': { svg: IconTribe },
  'icon.trophy': { svg: IconTrophy },
  'icon.material.hide': { svg: IconMaterialHide },
  'icon.material.bone': { svg: IconMaterialBone },
  'icon.material.herb': { svg: IconMaterialHerb },
  'structure.storage_pit': { svg: StructureStoragePit },
  'structure.drying_rack': { svg: StructureDryingRack },
  'structure.windbreak': { svg: StructureWindbreak },
  'structure.watchtower': { svg: StructureWatchtower },
  'structure.herb_garden': { svg: StructureHerbGarden },
  'structure.workshop': { svg: StructureWorkshop },
  'structure.plaza': { svg: StructurePlaza },
  'structure.fish_weir': { svg: StructureFishWeir },
  'blessing.mammoth': { svg: BlessingMammoth },
  'blessing.bear': { svg: BlessingBear },
  'blessing.wolf': { svg: BlessingWolf },
  'blessing.rabbit': { svg: BlessingRabbit },
  'blessing.owl': { svg: BlessingOwl },
  'blessing.turtle': { svg: BlessingTurtle },
  'blessing.squirrel': { svg: BlessingSquirrel },
  'blessing.tree': { svg: BlessingTree },
  'blessing.sun': { svg: BlessingSun },
  'blessing.river': { svg: BlessingRiver },
  'blessing.flint': { svg: BlessingFlint },
  'blessing.raven': { svg: BlessingRaven },
  'blessing.sabre': { svg: BlessingSabre },
  'blessing.deer': { svg: BlessingDeer },
  'blessing.ant': { svg: BlessingAnt },
  'legend.white_mammoth': { svg: LegendWhiteMammoth },
  'legend.one_eye_tiger': { svg: LegendOneEyeTiger },
  'legend.mountain_bear': { svg: LegendMountainBear },
  'legend.mist_wolf': { svg: LegendMistWolf },
  'legend.stone_back': { svg: LegendStoneBack },
  'legend.great_antler': { svg: LegendGreatAntler },
  'icon.camp': { svg: IconCamp },
  'icon.blessing': { svg: IconBlessing },
  'icon.quest': { svg: IconQuest },
  'icon.settings': { svg: IconSettings },
  'icon.help': { svg: IconHelp },
  'icon.auto': { svg: IconAuto },
  'icon.fast': { svg: IconFast },
  'icon.legend': { svg: IconLegend },
  'icon.calendar': { svg: IconCalendar },
  'icon.share': { svg: IconShare },
  'icon.hand': { svg: IconHand },
  'icon.cmd.gather': { svg: IconGather },
  'icon.cmd.hunt': { svg: IconHunt },
  'icon.cmd.craft': { svg: IconCraft },
  'icon.cmd.rest': { svg: IconRest },
  'icon.cmd.scout': { svg: IconScout },
};
