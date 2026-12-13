// core の公開 API。UI と persistence はここからだけ import する。
// 各関数は純粋関数で、引数の state を変更せず新しい state を返す。

export * from './types';

/** 新しいゲームを作る。seed から初期メンバーと乱数状態を決める */
export { newGame } from './setup';

/** 1 ターン（1 週）進める。docs/SPEC.md §9 の順序で処理する */
export { advanceTurn } from './turn';

/** 割り振りを、割り振れる人数に収まるよう補正する */
export { clampAssignments } from './commands';

/** 発明。canResearch は { ok, reason? } を返し、research は TurnResult を返す */
export { research, canResearch } from './inventions';

/** 移住。canMigrate は偵察ポイントが 100 以上か */
export { migrate, canMigrate } from './migration';

/** 通算週 → { year, season, seasonName, weekOfSeason } */
export { getCalendar } from './calendar';

/** メンバーの年齢段階、年齢（歳）、割り振れる人数 */
export { getAgeStage, ageYears, getAssignableCount } from './population';

/** 割り振りから、今週の食料の見込み { production, consumption, net } を出す（狩猟の乱数は期待値 1.0、イベントは含めない） */
export { forecastFood } from './food';
