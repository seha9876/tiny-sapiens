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
  /** ネームド（名のある仲間）。腕前は 1 + multPerLevel × (Lv − 1) 倍 */
  named: {
    /** 人口 ÷ perPopulation（切り捨て）が目標数。max が上限 */
    perPopulation: 3,
    max: 5,
    /** ゲーム開始時に昇格させる人数 */
    initial: 2,
    /** Lv1〜5 になる経験値のしきい値 */
    levelExp: [0, 4, 10, 18, 30],
    multPerLevel: 0.1,
    /** 狩りが成功したときの、狩人の追加の経験値 */
    huntSuccessExp: 1,
    /** 昇格したときの得意な仕事の最初のレベル */
    specialtyStartLevel: 2,
  },
  /** 絆と悲しみ（SPEC §3.2）。相棒は同じ仕事で働いた連続の週が weeksToPartner になるとできる */
  bond: { weeksToPartner: 8, workMult: 1.1 },
  grief: { weeks: 4, efficiencyMult: 0.7 },
  gather: { yieldPerPerson: 1.7, abundanceCostPerPerson: 0.01 },
  /** 素材。薬草は 実効人数 × herbPerPerson × 季節の採集係数（移動中は ×migration.yieldMult） */
  materials: { herbPerPerson: 0.15, herbCureChance: 0.7, herbPerInjured: 1, herbLogMin: 0.1 },
  hunt: {
    /** 成功したときの、実効人数 1 人あたりの食料（獲物の yield を掛ける） */
    yieldPerPerson: 2.5,
    abundanceBase: 0.5,
    abundanceWeight: 0.5,
    /** 成功したときの収穫の揺れ（期待値 1.0） */
    rollMin: 0.8,
    rollMax: 1.2,
    /** 成功率の上限 */
    maxSuccess: 0.95,
    /** この人数以上で狩るとケガ・死亡の確率が groupInjuryMult 倍 */
    groupSize: 3,
    groupInjuryMult: 0.7,
  },
  craft: { toolsPerPerson: 0.5, wisdomPerPerson: 1.0 },
  /** threshold に達すると移住先の候補が options 件見つかる */
  scout: { pointsPerPerson: 8, threshold: 100, options: 3 },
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
  /** 年代記の最大件数。超えたら founding を残して古い順に捨てる */
  chronicle: { max: 300 },
  abundance: {
    min: 0.3,
    regrowthPerWeek: 0.02,
    initial: 1.0,
  },
  migration: { yieldMult: 0.3 },
  /** 土地の危険度の目安。獲物の (ケガ率 + 死亡率 × fatalWeight) の加重平均がこの値以上なら「注意」「危険」 */
  danger: { fatalWeight: 4, caution: 0.07, danger: 0.16 },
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
    materials: { hide: 0, bone: 0, herb: 0 },
  },
} as const;
