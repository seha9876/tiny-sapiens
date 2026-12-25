// SPEC の数値定数。ロジックは持たない。
export const BALANCE = {
  calendar: { weeksPerSeason: 12, seasonsPerYear: 4 },
  /** 年齢の段階（週）。adultFrom 未満が子ども、elderFrom 以上が老人 */
  age: { adultFromWeeks: 48, elderFromWeeks: 384 },
  /** 見た目の年齢: 大人・老人になる歳と、いちばん上の歳 */
  ageLook: { adultYears: 13, elderYears: 45, maxYears: 70 },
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
    /** 得意な仕事がこのレベルになると、才能を選べる（SPEC §3.4） */
    talentLevel: 3,
  },
  /** 絆と悲しみ（SPEC §3.2）。相棒は同じ仕事で働いた連続の週が weeksToPartner になるとできる */
  bond: { weeksToPartner: 8, workMult: 1.1 },
  grief: { weeks: 4, efficiencyMult: 0.7 },
  gather: { yieldPerPerson: 1.42, abundanceCostPerPerson: 0.013 },
  /** 素材。薬草は 実効人数 × herbPerPerson × 季節の採集係数（移動中は ×migration.yieldMult） */
  materials: { herbPerPerson: 0.15, herbCureChance: 0.7, herbPerInjured: 1, herbLogMin: 0.1 },
  hunt: {
    /** 成功したときの、実効人数 1 人あたりの食料（獲物の yield を掛ける） */
    yieldPerPerson: 2.0,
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
    /** この健康より低い者は「疲れている」。割り振りでは最後に選ばれ、おまかせでは休ませる */
    tired: 45,
    restGain: 15,
    injuredNoRestLoss: 5,
    restCureChance: 0.4,
    starvationScale: 30,
    /** 飢えのダメージの個人差（±割合） */
    starvationSpread: 0.5,
  },
  spoilage: 0.03,
  /** 近くの部族（SPEC §4.4） */
  tribe: {
    /** 偵察の候補が出たとき、まだ出会っていない部族と出会う確率 */
    meetChance: 0.8,
    /** 仲の範囲と、言葉の段階のしきい値（未満）。敵対 < hostile ≤ 冷たい < cold ≤ ふつう < normal ≤ 友好 < friendly ≤ 親友 */
    relation: { min: -100, max: 100, hostile: -40, cold: 0, normal: 30, friendly: 60 },
    /** 毎週、仲が落ち着く仲へ近づく量 */
    settleStep: 1,
    /** 移住のとき、仲が残る割合と、離ればなれになる確率 */
    migration: { relationKeep: 0.5, separateChance: 0.5 },
    /** 好戦的な相手のとき、略奪の重みに掛ける倍率 */
    warlikeWeightMult: 2,
    /** 迎え撃ち。守りの力 = 狩猟 × hunt + 偵察 × scout + そのほかの働ける大人 × other（武器があれば、それぞれ weaponMult 倍） */
    raid: {
      hunt: 1.0, scout: 0.7, other: 0.3,
      weapons: ['spear', 'bow'],
      weaponMult: 1.2,
      /** 勝つ確率 = clamp(守り ÷ (守り + 相手の強さ × strengthCoef), minChance, maxChance) */
      strengthCoef: 0.6, minChance: 0.1, maxChance: 0.9,
      /** 迎え撃ち方が相手の近づき方に合ったとき・裏目に出たときの、守りの力の倍率 */
      readMult: 1.7, misreadMult: 0.6,
      /** 勝ったら: 相手の強さ −winStrength（最低 minStrength）、仲 +winRelation */
      winStrength: 2, minStrength: 2, winRelation: 5,
      /** 負けたら: ケガ人、死亡の確率、食料の増減（%）、仲 */
      loseInjured: 2, loseDeathChance: 0.3, loseFoodPercent: -20, loseRelation: -5,
    },
    /** 交易。比率 r = 1 + 仲 ÷ relationDivisor */
    trade: {
      minRelation: 0,
      relationDivisor: 200,
      /** 渡す素材の数（申し出 1・2） */
      materialBatch: 2,
      /** 食料に換える 1 個あたりの食料: 好む素材 / それ以外 */
      likedFood: 6, otherFood: 3.5,
      /** 食料を渡して好む素材を受け取る（申し出 3）。素材 = round(materialReturn × r) */
      foodBatch: 15, materialReturn: 2,
      relationGain: 2,
    },
    /** 贈り物（SPEC §4.5）。好む素材を materials 個。cooldownWeeks 週に 1 回 */
    gift: { materials: 3, relationGain: 20, cooldownWeeks: 4 },
    /** 盟約。結ぶと、仲が落ち着く先が settleAt まで上がる */
    pact: { minRelation: 60, food: 25, materials: 4, settleAt: 60 },
    /** 大集会（勝利）。盟約の数・人口・食料 */
    alliance: { pacts: 3, minPopulation: 12, food: 80 },
  },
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
  event: {
    chance: 0.37,
    /** 選択式のできごとは、前に起きてから weeks 週たつまで重みを mult 倍にする（上から順に、はじめに当てはまるもの） */
    repeat: [{ weeks: 24, mult: 0.04 }, { weeks: 72, mult: 0.3 }],
  },
  /** 洞窟たんけん（SPEC §30） */
  cave: {
    fromWeek: 6, cooldownWeeks: 12, foodCost: 4, minHealth: 50, maxDepth: 6, recordDepth: 4,
    /** 1 つ奥へ進むごとの、量の増え方と危なさの増え方 */
    amountPerDepth: 0.3, dangerPerDepth: 0.035,
    /** 偵察の腕前 1 レベルごとに、危なさが減る割合 */
    skillGuard: 0.08,
    fatiguePerDepth: 4,
    treasure: { wisdom: 10, materials: { bone: 2 } },
  },
  /** 今週の好機（SPEC §29）。fromWeek 週から、週ごとに chance であらわれる */
  opportunity: { chance: 0.3, fromWeek: 3, minMembers: 3 },
  /** 槍投げ（SPEC §28）。rewards は当てた数ごとの [成功率, とれる量] の倍率 */
  spear: {
    throws: 3, cooldownWeeks: 4, minDifficulty: 2,
    rewards: [[1, 1], [1.08, 1.05], [1.18, 1.15], [1.3, 1.3]],
    swing: 0.42, speedBase: 1.5, speedPerDifficulty: 0.3, flightSeconds: 0.35, hitWidth: 0.09, hitWidthPerDifficulty: 0.012,
    /** 難易度ごとの、獲物の速さの倍率 */
    pace: { easy: 0.8, normal: 1, hard: 1.12 },
  },
  /** 木の実つみ（SPEC §32）。gradeShares は、赤い実の全部に対する、出来 1〜3 に必要な点の割合 */
  berries: {
    fromWeek: 2, cooldownWeeks: 4, minSeason: 0.7, slots: 9, seconds: 10, everySeconds: 0.55, showSeconds: 1.35, poisonChance: 0.32, poisonPenalty: 2,
    /** 難易度ごとの、見えている時間の倍率 */
    pace: { easy: 1.25, normal: 1, hard: 0.85 },
    gradeShares: [0.4, 0.65, 0.88], rewards: [1, 1.08, 1.16, 1.25],
  },
  /** ネームドの夢（SPEC §38）。上の段は目標、下の段はかなったときのほうび */
  dream: {
    fromWeek: 6, restWeeks: 6, changeWeeks: 36, bigDifficulty: 4, kills: 3, masterLevel: 4, stockPerMember: 7, stockBase: 30, people: 2, friend: 60, invent: 2,
    wisdom: 3, health: 5, exp: 3,
  },
  /** わざで最高の出来を出したとき、その仕事のネームドがもらう経験値（SPEC §37） */
  skill: { perfectExp: 2 },
  /** 石割り（SPEC §35）。strain は 1 打の負担の幅、grades は出来 1〜3 に必要な鋭さ、rewards は道具 */
  knapping: {
    fromWeek: 3, cooldownWeeks: 5, blows: 5, toughness: [5, 13],
    soft: { sharp: 1, strain: [0, 1] }, hard: { sharp: 3, strain: [2, 4] },
    /** 難易度ごとの、石のねばりの足し分 */
    toughnessBonus: { easy: 1, normal: 0, hard: -1 },
    /** 残りのねばりがこれ以下になるごとに、音があやしくなる */
    dangerMargins: [4, 2, 0],
    grades: [5, 8, 11], rewards: [0, 0.3, 0.7, 1.2],
  },
  /** 足あとたどり（SPEC §36）。まちがいが maxMisses をこえると見失う。rewards は出来 0〜3 */
  tracking: {
    fromWeek: 4, cooldownWeeks: 5, cols: 4, rows: 5, maxMisses: 2,
    steps: { easy: 6, normal: 7, hard: 8 }, stepSeconds: { easy: 0.55, normal: 0.42, hard: 0.36 },
    rewards: [{ scout: 0, food: 0 }, { scout: 6, food: 0 }, { scout: 12, food: 2 }, { scout: 18, food: 4 }],
  },
  /** 名前の長さの上限（SPEC §27） */
  names: { memberMax: 6, tribeMax: 10 },
  /** 季節の行事（SPEC §26）。食料 base + perMember × 人数で、weeks 週つづく */
  rite: { fromWeek: 12, base: 2, perMember: 1.3, weeks: 6, safeWeeks: 3 },
  /** 勝ったあとの物語（SPEC §25）。勝ってから冬を 1 回越えるごとに、採集と狩猟の実りに yieldPerWinter を、腐敗に rotPerWinter を掛ける */
  epilogue: {
    yieldPerWinter: 0.78, rotPerWinter: 1.2,
    /** 寒さへの工夫。1 段ごとに実り ×yieldMult。知恵は wisdom × growth の段数乗、素材は 段 + 1 に比例 */
    warmth: { yieldMult: 1.1, wisdom: 80, growth: 1.4, hide: 6, bone: 4 },
  },
  /** 長老の助言を出す目安（SPEC §24）。fatal は狩人 1 人あたりの死亡の確率で、人手不足なら少しでもあれば言う */
  advice: { foodWeeks: 3, weakHealth: 45, strongHealth: 65, fatal: 0.02, tiredHealth: 40, poorLand: 0.5, toolsPerWorker: 0.3, beginnerWeeks: 24, idle: 2 },
  /** 野営地の設備（SPEC §14）。住居を発明すると 1 つ増える */
  camp: { slots: 3, shelterExtra: 1, migrateRefund: 0.5 },
  /** 祖霊の加護（SPEC §15）。誰も欠けずに冬を越えると候補が 1 つ増える */
  /** bondWeight: 持っている加護と結びになる候補の出やすさ */
  blessing: { options: 3, perfectExtra: 1, bondWeight: 2 },
  /** 年を追うごとに冬がきびしくなる（SPEC §16）。2 年目から、冬の消費に 1 年ごとに add、最大 max */
  iceAge: { add: 0.11, max: 0.44 },
  /** 伝説の獣（SPEC §18） */
  legend: {
    firstWeek: 30, minPopulation: 7, chance: 0.1, stayWeeks: 10, cooldownWeeks: 24,
    /** 次にあらわれる候補の数と、「伝説をこえて」に必要な数 */
    poolSize: 3, masterCount: 4,
    /** 1 週に与える傷 = 実効人数 × 狩猟の補正（道具をふくむ） × perPower × 揺れ */
    perPower: 1, rollMin: 0.7, rollMax: 1.3,
    /** 年が進むほどタフになる（1 年ごとの割合） */
    hpPerYear: 0.12,
    /** 獣のようすに合う構えで挑んだときの、与える傷とケガ・死亡の倍率 */
    readDamage: 1.4, readRisk: 0.6,
  },
  /** 移り変わりの記録の間隔（週） */
  history: { every: 4 },
  /** まとめて進めるときの最大の週 */
  fastForward: { weeks: 4 },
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
