import type { ComponentType } from 'preact';
import type { CommandId, WeatherId } from '../../core';
import type { SvgProps } from './svg/base';
import { AnimalMammoth, AnimalWolf } from './svg/animals';
import { BgAutumn, BgSpring, BgSummer, BgWinter } from './svg/backgrounds';
import {
  IconCraft,
  IconFood,
  IconGather,
  IconHunt,
  IconInvention,
  IconMigrate,
  IconPopulation,
  IconRest,
  IconScout,
  IconTools,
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
  | 'animal.mammoth'
  | 'animal.wolf'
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
  'animal.mammoth': { svg: AnimalMammoth },
  'animal.wolf': { svg: AnimalWolf },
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
  'icon.cmd.gather': { svg: IconGather },
  'icon.cmd.hunt': { svg: IconHunt },
  'icon.cmd.craft': { svg: IconCraft },
  'icon.cmd.rest': { svg: IconRest },
  'icon.cmd.scout': { svg: IconScout },
};
