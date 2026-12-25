import { BALANCE } from '../data/balance';
import { getEpilogueView } from './epilogue';
import { updateDreams } from './dreams';
import { updateEpithets } from './epithets';
import { offerBlessings } from './blessings';
import { activeWinter, currentSeason, getWinterKindDef, rollWinterKind } from './climate';
import { fightLegend, getLegendDef, isHuntingLegend, legendRisk, updateLegend } from './legends';
import { addQuestProgress, checkQuest, isSeasonStart, startQuest } from './quests';
import { getCalendar } from './calendar';
import { assignMembers, clampAssignments, computeCraft, computeScout, crewPower, headcounts } from './commands';
import { getAnimalDef, getRegionDef, getSeasonDef, getWeatherDef } from './defs';
import { getHuntStanceDef, huntRisk, huntSuccessChance, rollHuntYield, rollPrey, rollRegionOptions } from './hunting';
import { onDeath, record } from './chronicle';
import { isAwaitingChoice, rollEvent } from './events';
import { formatMaterials } from './materials';
import { fmt } from './format';
import { computeConsumption, computeProduction } from './food';
import { getBonus, getModifier } from './modifiers';
import { assignParents, elderWisdom, fatigueMult, gainExp, promoteNamed, riskMult, updatePartners } from './named';
import { addMember, getAgeStage, isGrieving, lifespanDeathChance } from './population';
import { chance, createRng, float, weightedPick } from './rng';
import { checkScenario } from './scenarios';
import { closeCave } from './caves';
import { rollOpportunity, settleOpportunity } from './opportunities';
import { maybeMeetTribe, settleRelations } from './tribes';
import type { Assignments, GameState, LogEntry, TurnResult, WeatherId, WorkId } from './types';

export interface TurnOptions {
  /** false ならランダムイベントを起こさない（テスト用） */
  events?: boolean;
}

export function advanceTurn(state: GameState, assignments: Assignments): TurnResult {
  return advanceTurnWith(state, assignments);
}

export function advanceTurnWith(state: GameState, assignments: Assignments, options: TurnOptions = {}): TurnResult {
  // 選択待ちのイベントがあるあいだは進まない（SPEC §8.1）
  if (state.status !== 'playing' || isAwaitingChoice(state)) return { state, log: [] };

  const s = structuredClone(state);
  // 今のイベントにない id が残っていたら捨てる
  s.pendingEvent = null;
  const rng = createRng(s.rngState);
  const log: LogEntry[] = [];
  const H = BALANCE.health;

  // 洞窟にもぐったままなら、持ち物を持って帰ってくる（画面では起きない）
  if (s.cave) closeCave(s, log, s.cave.loot);

  // 1. 割り振りの補正
  const a = clampAssignments(s, assignments);
  s.lastAssignments = { ...a };
  const groups = assignMembers(s, a);
  const injuredAtStart = s.members.filter((m) => m.injured).map((m) => m.id);
  // 手順 9 で悲しみの週を減らす対象（この週に新しく悲しんだ者は、4 週まるごと続くよう除く）
  const grievingAtStart = new Set(s.members.filter(isGrieving).map((m) => m.id));
  const weather = getWeatherDef(s.weather);
  const wasMigrating = s.migrating;

  // 好機: 人が集まっていれば、ほうびが入る（SPEC §29）
  settleOpportunity(s, a, log);

  // 2. 採集・狩猟・道具づくり・偵察
  const prey = getAnimalDef(s.prey);
  // 割り振りの人数はネームド以外の分。ネームドもふくめた人数と実効人数はここで出す
  const heads = headcounts(s, a);
  const vsLegend = isHuntingLegend(s) && heads.hunt > 0;
  const huntOk = !vsLegend && heads.hunt > 0 && chance(rng, huntSuccessChance(s, a));
  const prod = computeProduction(s, a, huntOk ? rollHuntYield(rng) : 0);
  const craft = computeCraft(s, a);
  const scoutGain = computeScout(s, a);
  const huntPower = crewPower(s, a, 'hunt');
  // 薬草は 実効人数 × 係数 × 季節の採集係数（移動中は ×0.3）
  const herbGain = heads.gather > 0
    ? crewPower(s, a, 'gather') * BALANCE.materials.herbPerPerson * currentSeason(s).gather *
      getModifier(s, 'herbGather') * (s.migrating ? BALANCE.migration.yieldMult : 1)
    : 0;
  const hideBefore = s.materials.hide;
  s.materials.herb += herbGain + getBonus(s, 'herbPerWeek');
  const herbText = herbGain >= BALANCE.materials.herbLogMin ? `・薬草 +${fmt(herbGain)}` : '';
  if (heads.gather > 0) log.push({ tone: 'good', text: `採集で食料 +${fmt(prod.gather)}${herbText}`, scene: 'gather', crew: heads.gather, prelude: `${heads.gather}人で木の実や草をさがしている…` });
  if (prod.trap > 0) {
    log.push({ tone: 'good', text: `罠に獲物がかかっていた（食料 +${fmt(prod.trap)}）`, scene: 'gather' });
  }
  const legendDef = vsLegend && s.legend ? getLegendDef(s.legend.id) : null;
  let slain = false;
  if (vsLegend) {
    slain = fightLegend(s, rng, a, heads.hunt, groups.hunt.filter((m) => m.named).map((m) => m.name), log);
  } else if (heads.hunt > 0) {
    const huntPrelude = `${heads.hunt}人で${prey.name}を追っている…`;
    if (huntOk) {
      for (const [id, n] of Object.entries(prey.drops) as [keyof typeof s.materials, number][]) s.materials[id] += n;
      const dropText = formatMaterials(prey.drops);
      s.stats.kills[prey.id] = (s.stats.kills[prey.id] ?? 0) + 1;
      log.push({ tone: 'good', text: `${prey.name}をしとめた！ 食料 +${fmt(prod.hunt)}${dropText ? `（${dropText}）` : ''}`, scene: 'hunt', animal: prey.id, crew: heads.hunt, prelude: huntPrelude });
      if (prey.difficulty >= 4) {
        const names = groups.hunt.filter((m) => m.named).map((m) => m.name);
        record(s, 'hunt', `${names.length > 0 ? names.join('・') : '狩人'}たちが${prey.name}をしとめた！`);
      }
    } else {
      const short = huntPower < prey.minHunters ? '人手が足りなかった。' : '';
      log.push({ tone: 'info', text: `${prey.name}に逃げられた…。${short}`, scene: 'hunt', animal: prey.id, crew: heads.hunt, prelude: huntPrelude });
    }
  }
  if (wasMigrating && heads.gather + heads.hunt > 0) {
    log.push({ tone: 'info', text: '移動のあとで、採集と狩猟は少ししか進まなかった。' });
  }
  s.food += prod.gather + prod.hunt + prod.trap;
  // 採集すると、実効人数に応じて土地がやせる（SPEC §4.1）。大胆な狩りでもやせる（SPEC §4.2）
  const gatherCrew = crewPower(s, a, 'gather');
  s.region.abundance = Math.max(BALANCE.abundance.min, s.region.abundance - BALANCE.gather.abundanceCostPerPerson * gatherCrew - (getHuntStanceDef(s.huntStance).abundanceCost ?? 0) * huntPower);

  // 狩猟のケガと死亡（獲物ごとに危険度が違う）
  const hunters = groups.hunt;
  // 伝説の獣と戦った週は、その獣の危険で判定する
  const foe = legendDef ? { name: `「${legendDef.name}」`, ...legendRisk(s, legendDef) } : prey;
  const risk = huntRisk(s, foe, hunters.length);
  const newlyInjured = new Set<number>();
  for (const h of hunters) {
    // 狩人 1 人ごとに、その人の性格の倍率を掛ける
    const mult = riskMult(h);
    if (risk.fatal > 0 && chance(rng, risk.fatal * mult)) {
      log.push({ tone: 'bad', text: `${h.name}が${foe.name}にやられて亡くなった…。`, scene: 'hunt' });
      onDeath(s, rng, h, { type: 'hunt', animal: foe.name }, log);
      continue;
    }
    if (chance(rng, risk.injury * mult)) {
      h.injured = true;
      newlyInjured.add(h.id);
      log.push({ tone: 'bad', text: `${h.name}が狩りでケガをした。`, scene: 'hunt' });
    }
  }

  // ネームドの経験値と戦績（その週に就いていた仕事。狩りで亡くなった者は除く）
  const jobs: [WorkId, typeof groups.gather][] = [
    ['gather', groups.gather], ['hunt', groups.hunt], ['craft', groups.craft], ['scout', groups.scout],
  ];
  for (const [work, members] of jobs) {
    for (const m of members) {
      if (!m.named || !s.members.includes(m)) continue;
      m.named.record.weeksWorked += 1;
      gainExp(s, m, work, 1, log);
      if (work === 'hunt' && slain) gainExp(s, m, 'hunt', BALANCE.named.huntSuccessExp * 3, log);
      if (work === 'hunt' && huntOk) {
        m.named.record.kills[prey.id] = (m.named.record.kills[prey.id] ?? 0) + 1;
        gainExp(s, m, 'hunt', BALANCE.named.huntSuccessExp, log);
      }
    }
  }

  updateEpithets(s, slain ? hunters : [], log);

  if (heads.craft > 0) {
    s.tools += craft.tools;
    s.wisdom += craft.wisdom;
    log.push({ tone: 'good', text: `道具づくりで道具 +${fmt(craft.tools)}、知恵 +${fmt(craft.wisdom)}`, scene: 'craft', crew: heads.craft, prelude: '石を打ち、道具をこしらえている…' });
  }
  if (heads.scout > 0) {
    const scoutPrelude = '仲間が遠くの土地を見に出かけた…';
    if (s.migrationOptions.length > 0) {
      log.push({ tone: 'info', text: '移住先の候補はもう見つかっている。これ以上の偵察はいらない。' });
    } else {
      s.scoutProgress = Math.min(BALANCE.scout.threshold, s.scoutProgress + scoutGain);
      if (s.scoutProgress >= BALANCE.scout.threshold) {
        s.migrationOptions = rollRegionOptions(rng, s.region.id, BALANCE.scout.options);
        const names = s.migrationOptions.map((o) => getRegionDef(o.id).name).join('、');
        log.push({ tone: 'event', text: `偵察から戻った仲間が、新しい土地を見つけてきた！（${names}）「移住」から行き先を選べる。`, scene: 'scout', crew: heads.scout, prelude: scoutPrelude });
        maybeMeetTribe(s, rng, log, 'scout');
      } else {
        log.push({ tone: 'info', text: `新天地の偵察が進んだ（${Math.floor(s.scoutProgress)}/${BALANCE.scout.threshold}）`, scene: 'scout', crew: heads.scout, prelude: scoutPrelude });
      }
    }
  }
  s.migrating = false;

  // 3. 老人の知恵
  const elderTotal = s.members.filter((m) => getAgeStage(m) === 'elder').reduce((t, m) => t + elderWisdom(m), 0);
  // 壁画の知恵（毎週）も一緒に入る
  const wisdomGain = elderTotal + getBonus(s, 'wisdomPerWeek');
  s.wisdom += wisdomGain;

  // 季節の願い（SPEC §17）: この週に増えた分を数える
  addQuestProgress(s, 'food', prod.gather + prod.hunt + prod.trap + (slain && legendDef ? legendDef.food : 0), log);
  addQuestProgress(s, 'huntSuccess', huntOk || slain ? 1 : 0, log);
  addQuestProgress(s, 'tools', heads.craft > 0 ? craft.tools : 0, log);
  addQuestProgress(s, 'wisdom', wisdomGain + (heads.craft > 0 ? craft.wisdom : 0), log);
  addQuestProgress(s, 'herb', herbGain + getBonus(s, 'herbPerWeek'), log);
  addQuestProgress(s, 'hide', s.materials.hide - hideBefore, log);
  addQuestProgress(s, 'scout', heads.scout > 0 ? scoutGain : 0, log);

  // 4. 道具の摩耗
  s.tools = Math.max(0, s.tools - BALANCE.tools.wearPerWorker * (heads.gather + heads.hunt));

  // 5. 食料の消費と不足
  const consumption = computeConsumption(s);
  s.food -= consumption;
  if (s.food < 0) {
    const shortage = -s.food;
    const rate = consumption > 0 ? Math.min(1, shortage / consumption) : 0;
    s.food = 0;
    // 個人差を付けて、全員が同じターンに倒れないようにする
    const loss = H.starvationScale * rate;
    const spread = H.starvationSpread;
    for (const m of s.members) m.health -= loss * float(rng, 1 - spread, 1 + spread);
    log.push({ tone: 'bad', text: `食料が足りない！ みんなおなかをすかせている…（体力 -${fmt(loss)}）`, scene: 'hunger' });
  } else {
    log.push({ tone: 'info', text: `食料を ${fmt(consumption)} 食べた。` });
  }

  // 6. 健康
  const work = new Set([...groups.gather, ...groups.hunt, ...groups.craft, ...groups.scout].map((m) => m.id));
  const weatherDamage = weather.healthDamage * getModifier(s, 'weatherDamage') * (activeWinter(s)?.weatherDamage ?? 1);
  const healthBonus = getBonus(s, 'healthPerWeek');
  for (const m of s.members) {
    let d = work.has(m.id) ? -H.workLoss * fatigueMult(m) : H.restGain;
    if (newlyInjured.has(m.id)) d -= H.injuredNoRestLoss;
    d += healthBonus - weatherDamage;
    m.health = Math.min(H.max, m.health + d);
  }
  // ケガ人 1 人につき薬草 1 つを使い、治る確率を上げる
  const M = BALANCE.materials;
  let herbUsed = 0;
  const cureLog: LogEntry[] = [];
  for (const id of injuredAtStart) {
    const m = s.members.find((x) => x.id === id);
    if (!m) continue;
    let p: number = H.restCureChance;
    if (s.materials.herb >= M.herbPerInjured) {
      s.materials.herb -= M.herbPerInjured;
      herbUsed += 1;
      p = Math.min(1, M.herbCureChance + getBonus(s, 'herbCure'));
    }
    if (chance(rng, p)) {
      m.injured = false;
      cureLog.push({ tone: 'good', text: `${m.name}のケガが治った。` });
    }
  }
  if (herbUsed > 0) log.push({ tone: 'info', text: `薬草でケガの手当てをした（${herbUsed}個）` });
  log.push(...cureLog);
  if (weatherDamage > 0) log.push({ tone: 'bad', text: `${weather.name}で体力が少し削られた。`, scene: 'weather' });

  // 7. ランダムイベント
  if (options.events !== false) rollEvent(s, rng, heads, log);

  // 8. 衰弱死
  for (const m of s.members.filter((x) => x.health <= 0)) {
    log.push({ tone: 'bad', text: `${m.name}が衰弱で亡くなった。`, scene: 'death' });
    onDeath(s, rng, m, { type: 'weak' }, log);
  }

  // 9. 加齢と寿命。悲しみの週を 1 減らす
  for (const m of s.members) {
    if (!grievingAtStart.has(m.id) || !m.griefWeeks) continue;
    m.griefWeeks -= 1;
    if (m.griefWeeks <= 0) delete m.griefWeeks;
  }
  for (const m of [...s.members]) {
    m.ageWeeks += 1;
    const p = lifespanDeathChance(m.ageWeeks);
    if (p > 0 && (p >= 1 || chance(rng, p))) {
      log.push({ tone: 'bad', text: `${m.name}が寿命で亡くなった。`, scene: 'death' });
      onDeath(s, rng, m, { type: 'age' }, log);
    }
  }

  // 10. 出生
  const B = BALANCE.birth;
  const adults = s.members.filter((m) => getAgeStage(m) === 'adult').length;
  const pop = s.members.length;
  const birthSeasonOk = !(B.noBirthSeasons as readonly string[]).includes(getCalendar(s.week).season);
  if (birthSeasonOk && adults >= B.minAdults && s.food >= pop * B.foodPerPerson) {
    const avg = s.members.reduce((t, m) => t + m.health, 0) / pop;
    if (avg >= B.minAvgHealth && chance(rng, Math.min(B.maxChance, B.chancePerAdultPair * Math.floor(adults / B.minAdults) * getModifier(s, 'birth')))) {
      const baby = addMember(s, rng, 0, B.newbornHealth);
      assignParents(s, rng, baby);
      s.stats.births += 1;
      record(s, 'birth', `${baby.name}が生まれた。`);
      log.push({ tone: 'good', text: `${baby.name}が生まれた！`, scene: 'birth' });
    }
  }
  // 昇格（人口に応じた目標数に届くまで、1 ターンに 1 人）
  promoteNamed(s, rng, log);
  // 相棒: その週に同じ仕事で働いた連続の週を数える（昇格したばかりの者はまだ働いていない）
  const worked = new Map<number, WorkId>();
  for (const [work, members] of jobs) for (const m of members) if (m.named) worked.set(m.id, work);
  updatePartners(s, worked, log);
  s.stats.peakPopulation = Math.max(s.stats.peakPopulation, s.members.length);

  // 11. 腐敗
  const rot = s.food * BALANCE.spoilage * getModifier(s, 'spoilage');
  s.food -= rot;
  if (rot >= 3) log.push({ tone: 'info', text: `備蓄が ${fmt(rot)} ほど傷んでしまった。` });

  // 12. 豊かさの回復。近くの部族の仲が落ち着く仲へ 1 近づく
  s.region.abundance = Math.min(s.region.maxAbundance, s.region.abundance + BALANCE.abundance.regrowthPerWeek);
  settleRelations(s);

  // 13. 週を進めて翌週の天候
  const prevSeason = getCalendar(s.week).season;
  s.week += 1;
  const nextSeason = getSeasonDef(getCalendar(s.week).season);
  const entries = Object.entries(nextSeason.weatherWeights) as [WeatherId, number][];
  const nextWeather = weightedPick(rng, entries, ([, w]) => w)?.[0] ?? 'sunny';
  s.weather = nextWeather;
  s.prey = rollPrey(rng, s.region.id, s.week);
  log.push({ tone: 'info', text: `来週の天気は${getWeatherDef(nextWeather).name}。${getAnimalDef(s.prey).name}の気配がする。` });

  // 冬を越えた（全滅したターンでは出さない）
  if (prevSeason === 'winter' && getCalendar(s.week).season === 'spring' && s.members.length > 0) {
    const winterStart = s.week - BALANCE.calendar.weeksPerSeason;
    const lost = s.chronicle.filter((e) => e.kind === 'death' && e.week >= winterStart && e.week < s.week).length;
    const nth = Math.floor(s.week / (BALANCE.calendar.weeksPerSeason * BALANCE.calendar.seasonsPerYear));
    const text = lost > 0
      ? `${nth} 回目の冬を越えた！（冬のあいだに亡くなったのは ${lost} 人）`
      : '誰も欠けずに冬を越えた！';
    if (lost === 0) s.stats.perfectWinters += 1;
    log.push({ tone: 'good', text, scene: 'season', crew: s.members.length, prelude: '長い冬が、終わろうとしている…' });
    // 冬の最後の週の出来事として残す
    record(s, 'winter', text, s.week - 1);
    const epilogue = getEpilogueView(s);
    if (epilogue) log.push({ tone: 'bad', text: `大地がまた少し冷えた。採集と狩猟の実りは、もとの ${epilogue.yieldPercent}% になった。`, scene: 'season' });
    if (getWinterKindDef(s.winterKind).harsh) s.stats.harshWinters += 1;
    s.winterKind = null;
    // 祖霊の加護（SPEC §15）
    offerBlessings(s, rng, lost === 0);
    if (s.blessingOffer.length > 0) {
      log.push({ tone: 'event', text: `祖霊たちが、冬を越えた部族を見ている。加護を 1 つ授かろう。${lost === 0 ? '（誰も欠けなかったので、候補が 1 つ多い）' : ''}` });
    }
  }
  // 秋のはじめに、冬の種類が決まって前ぶれが出る（SPEC §16）
  if (getCalendar(s.week).season === 'autumn' && prevSeason !== 'autumn') {
    s.winterKind = rollWinterKind(s, rng);
    const kind = getWinterKindDef(s.winterKind);
    log.push({ tone: kind.harsh ? 'bad' : 'info', text: `${kind.omen}（${kind.name}: ${kind.effect}）`, scene: 'season', prelude: '長老が、空のにおいをかいでいる…' });
  }
  if (s.members.length > 0) {
    updateDreams(s, log);
    checkQuest(s, log);
    if (isSeasonStart(s.week)) startQuest(s, rng, log);
    updateLegend(s, rng, log);
    rollOpportunity(s);
  }
  if (s.week % BALANCE.history.every === 0 || s.members.length === 0) {
    s.history.push({ week: s.week, population: s.members.length, food: Math.round(s.food) });
  }

  // 14. 全滅
  if (s.members.length === 0) {
    s.status = 'lost';
    s.pendingEvent = null;
    log.push({ tone: 'bad', text: '部族の最後のひとりがいなくなった…。', scene: 'death' });
  }

  checkScenario(s, log);

  s.rngState = rng.state;
  return { state: s, log };
}
