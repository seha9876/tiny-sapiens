// 選択式のできごとの絵（SPEC §8.3）。いる土地の景色の上に、出てくるものを左からならべる。
import type { SpriteId } from './registry';

/** ほかに 'tribe' = 相手の部族の旗とその人、'hero' = 主役のネームド、'partner' = その相棒 */
export type EventProp = SpriteId | 'tribe' | 'hero' | 'partner';

export interface EventArt {
  props: EventProp[];
  /** 夜の場面・洞窟の中の場面 */
  scene?: 'night' | 'cave';
}

const c = 'member.child';
const a = 'member.adult';
const e = 'member.elder';
const day = (...props: EventProp[]): EventArt => ({ props });
const night = (...props: EventProp[]): EventArt => ({ props, scene: 'night' });
const cave = (...props: EventProp[]): EventArt => ({ props, scene: 'cave' });

export const EVENT_ART: Record<string, EventArt> = {
  // 選ぶことのない、起きるだけのもの
  bumper_crop: day('icon.cmd.gather', a, 'berry.ripe'), plague: day(a, 'icon.material.herb', c), strange_stone: day(c, 'blessing.flint'), tool_break: day(a, 'icon.tools'),
  bitter_night: night('weather.coldsnap', a, c), elder_tale: night(e, c, c), earthquake: day(a, 'legend.stone_back'),
  beast_attack: day(a, 'animal.tiger'), wanderer: day(a), flood: day('weather.rain', 'structure.storage_pit'), herd: day('animal.deer', 'animal.deer', 'animal.boar'),
  ember: day('weather.storm', a), injured_traveler: day(a, 'icon.material.herb'), cave_noise: day('icon.cave', a), strange_fruit: day('berry.ripe', c),
  wolf_pup: day('animal.wolf'), storm_warning: day('weather.storm', e), frozen_river: day(a, 'structure.fish_weir'), elder_request: day(e, a, c),
  cold_wind: day('weather.coldsnap', a, c), bone_flute: day(c, 'icon.material.bone'), cave_shelter: day('weather.snow', 'icon.cave'), storyteller: night(e, 'structure.plaza', c),
  ice_fishing: day('structure.fish_weir', a),
  tribe_trade: day('tribe', 'icon.material.hide', a), tribe_gift: day('tribe', 'icon.food'), tribe_festival: day('tribe', 'structure.plaza'), tribe_merge: day('tribe', e),
  tribe_raid: day('tribe', 'icon.cmd.hunt', a), tribe_quarrel: day('tribe', a), distant_smoke: day(e, 'structure.plaza'),
  lost_calf: day(c, 'animal.mammoth'), calf_returns: day('animal.mammoth', a), painted_cave: cave(a), cave_secret: cave(e, a), rival_boast: day(a, a),
  burnt_camp: day('icon.camp', a), youth_thanks: day(a, a, 'icon.food'), stone_ring: day('legend.stone_back', c), stone_ring_2: day(a, a, 'icon.tools'), stone_ring_light: day(e, 'weather.sunny', c),
  river_lord: day(a, 'blessing.river'), river_lord_again: day(a, 'blessing.river'), night_steps: night('structure.storage_pit', c), crow_guide: day('blessing.raven', c),
  hero_brave: day('hero', 'icon.cmd.hunt'), hero_careful: day('hero', 'weather.storm'), hero_diligent: night('hero', 'icon.tools'), hero_glutton: day('hero', 'structure.drying_rack'),
  hero_scholar: day('hero', 'icon.wisdom'), hero_swift: day('hero', 'animal.deer'), hero_partners: day('hero', 'partner'), hero_teacher: day('hero', c),
  hero_crafter: day('hero', 'icon.tools'), hero_gatherer: day('hero', 'icon.cmd.gather'), hero_rival: day('hero', 'animal.wolf'), hero_lost: night(e, 'structure.watchtower'),
  star_shower: night(c, a, e), eclipse: night(a, c), honey: day('blessing.tree', a), child_adventure: day(c), feast: night(a, 'icon.food', a), locusts: day('icon.food', a),
  stranger_healer: day(a, 'icon.material.herb'), watch_alert: day('structure.watchtower', 'animal.boar'), workshop_idea: day('structure.workshop', a), plaza_dance: night(a, 'structure.plaza', c),
  thin_ice: day('weather.coldsnap', a), old_tool: day('icon.tools', c), place_forest: day('blessing.tree', a), place_foothills: day('blessing.flint', a), place_grassland: day('animal.rabbit', 'animal.deer', 'structure.plaza'),
  place_lakeside: night(c, a), place_valley: day(c), place_cave: day('structure.fish_weir', c), place_highland: day(a, c), place_wetland: day(a, 'icon.material.bone'), place_red: day(c, a),
  place_nuts: day('blessing.squirrel', c), place_frozen: day('legend.white_mammoth', a),
  era_pilgrims: day(a, a, c), era_glacier: night('weather.coldsnap', e), era_dispute: day(a, 'icon.cmd.gather', a), era_mice: day('structure.storage_pit', a), era_song: day(c, c, c), era_split: day(a, a, e),
  deed_keepsake: night(c, 'structure.plaza', e), deed_keepsake_2: day('icon.camp', a), deed_cave_child: day(c, e), deed_cave_winter: day('weather.snow', 'icon.cave', a), deed_cave_voice: cave(a),
  deed_legend_song: night(a, 'structure.plaza', c), deed_legend_cub: day(a, 'animal.bear'), deed_legend_cub_2: day('animal.bear', 'animal.rabbit'), deed_legend_rival: day(a, 'icon.cmd.hunt'),
  deed_thin_soup: night(c, 'icon.food', e), deed_full_belly: day('blessing.raven', a),
  river_child: day('tribe', c), river_child_2: day('tribe', a), stone_duel: day('tribe', e, 'icon.tools'), stone_duel_2: day('tribe', 'icon.tools'), wolf_warrior: day('tribe', a), wolf_warrior_2: night('tribe'),
  shell_promise: day('tribe', 'icon.food'), shell_promise_2: day('tribe', 'icon.material.hide'),
};
