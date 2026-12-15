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
import { BgAutumn, BgSpring, BgSummer, BgWinter } from './svg/backgrounds';
import {
  IconChronicle,
  IconCraft,
  IconFood,
  IconGather,
  IconHunt,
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
import { MemberAdult, MemberChild, MemberElder } from './svg/members';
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
  | `icon.cmd.${CommandId}`;

export interface SpriteEntry {
  svg: ComponentType<SvgProps>;
  /** PNG に差し替えるときのパス（例: new URL('./png/adult.png', import.meta.url).href） */
  png?: string;
}

export const registry: Record<SpriteId, SpriteEntry> = {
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
  'icon.cmd.gather': { svg: IconGather },
  'icon.cmd.hunt': { svg: IconHunt },
  'icon.cmd.craft': { svg: IconCraft },
  'icon.cmd.rest': { svg: IconRest },
  'icon.cmd.scout': { svg: IconScout },
};
