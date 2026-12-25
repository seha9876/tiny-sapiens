/** ミニゲーム 1 本の受けわたし。部族の週（SPEC §28・§32・§35・§36）と、わざくらべ（§37）で共通 */
export interface RoundProps<V, R> {
  view: V;
  /** 遊びおえて、結果を渡す */
  onFinish: (result: R) => void;
  /** はじめる前にやめる */
  onQuit: () => void;
  /** わざくらべのときの見出し（「2 本目」など）。なければ部族の週 */
  round?: string;
}
