// SPEC の数値定数。ロジックは持たない。
export const BALANCE = {
  calendar: { weeksPerSeason: 12, seasonsPerYear: 4 },
  /** 年齢の段階（週）。adultFrom 未満が子ども、elderFrom 以上が老人 */
  age: { adultFromWeeks: 48, elderFromWeeks: 384 },
  /** 作業効率 */
  efficiency: { adult: 1, elder: 0.5 },
  /** 段階ごとの食料消費 */
  foodUse: { child: 0.5, adult: 1, elder: 0.8 },
  elderWisdomPerWeek: 0.3,
  lifespan: {
    riskStartWeeks: 432,
    baseRisk: 0.01,
    riskStepWeeks: 48,
    riskStepAdd: 0.005,
    maxWeeks: 576,
  },
  birth: {
    minAdults: 2,
    foodPerPerson: 8,
    /** この季節には生まれない */
    noBirthSeasons: ['winter'],
    minAvgHealth: 50,
    chancePerAdultPair: 0.05,
    maxChance: 0.5,
    newbornHealth: 80,
  },
  gather: { yieldPerPerson: 1.7, abundanceCostPerPerson: 0.01 },
  hunt: {
    yieldPerPerson: 2.5,
    abundanceBase: 0.5,
    abundanceWeight: 0.5,
    rollMin: 0.3,
    rollMax: 1.7,
    rollExpected: 1.0,
    injuryChance: 0.08,
    groupSize: 3,
    groupInjuryMult: 0.7,
  },
  craft: { toolsPerPerson: 0.5, wisdomPerPerson: 1.0 },
  scout: { pointsPerPerson: 8, threshold: 100 },
  tools: { bonusMax: 0.3, wearPerWorker: 0.1 },
  health: {
    max: 100,
    workLoss: 3,
    restGain: 15,
    injuredNoRestLoss: 5,
    restCureChance: 0.4,
    starvationScale: 30,
    /** 飢えのダメージの個人差（±割合） */
    starvationSpread: 0.5,
  },
  spoilage: 0.03,
  abundance: {
    min: 0.3,
    regrowthPerWeek: 0.02,
    newRegionMin: 0.8,
    newRegionMax: 1.2,
    initial: 1.0,
  },
  migration: { yieldMult: 0.3 },
  event: { chance: 0.35 },
  /** 迷い人などで加わる大人 */
  joiner: { ageMin: 60, ageMax: 200, health: 80 },
  initial: {
    adults: 4,
    adultAgeMin: 60,
    adultAgeMax: 200,
    elders: 1,
    elderAge: 400,
    children: 1,
    childAge: 20,
    healthMin: 80,
    healthMax: 100,
    food: 30,
    tools: 2,
    wisdom: 0,
  },
} as const;
