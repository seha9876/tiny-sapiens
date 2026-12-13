import { BALANCE } from '../data/balance';
import { REGIONS } from '../data/regions';
import { addMember } from './population';
import { createRng, int, pick } from './rng';
import type { GameState } from './types';

export function newGame(seed: number): GameState {
  const rng = createRng(seed);
  const I = BALANCE.initial;
  const state: GameState = {
    schemaVersion: 1,
    rngState: 0,
    week: 0,
    weather: 'sunny',
    members: [],
    nextMemberId: 1,
    food: I.food,
    tools: I.tools,
    wisdom: I.wisdom,
    inventions: [],
    scoutProgress: 0,
    region: {
      name: pick(rng, REGIONS) ?? REGIONS[0] ?? '',
      abundance: BALANCE.abundance.initial,
      maxAbundance: BALANCE.abundance.initial,
    },
    migrating: false,
    status: 'playing',
    stats: { births: 0, deaths: 0, peakPopulation: 0 },
    lastAssignments: { gather: 0, hunt: 0, craft: 0, scout: 0, rest: 0 },
  };
  const health = () => int(rng, I.healthMin, I.healthMax);
  for (let i = 0; i < I.adults; i++) addMember(state, rng, int(rng, I.adultAgeMin, I.adultAgeMax), health());
  for (let i = 0; i < I.elders; i++) addMember(state, rng, I.elderAge, health());
  for (let i = 0; i < I.children; i++) addMember(state, rng, I.childAge, health());
  state.stats.peakPopulation = state.members.length;
  state.rngState = rng.state;
  return state;
}
