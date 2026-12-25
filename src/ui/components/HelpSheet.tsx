import { Sprite } from '../art/Sprite';
import type { SpriteId } from '../art/registry';
import { helpSheetOpen, updateSettings } from '../store';
import { BottomSheet } from './BottomSheet';

interface Page { icon: SpriteId; title: string; text: string }

/** 最初の組だけ開いておき、ほかは気になったときに読めるようにたたむ */
const GROUPS: { title: string; pages: Page[] }[] = [
  { title: 'まずはこれだけ', pages: [
    { icon: 'icon.invention', title: 'めざすもの', text: '知恵をためて発明を重ね、「農耕」「牧畜」「村づくり」のどれかにたどりつけば勝ち。3 つの部族と盟約を結んで「大集会」を開いても勝ちです。全員いなくなると絶滅です。' },
    { icon: 'icon.cmd.gather', title: '毎週すること', text: '仲間を採集・狩猟・道具づくり・偵察に割り振って「ターン終了」。割り振らなかった人は休んで元気になります。迷ったら「おまかせ」。' },
    { icon: 'weather.snow', title: '冬がいちばんの敵', text: '冬は食べものがとれず、たくさん食べます。秋のはじめに冬の種類がわかるので、12 週のあいだに備えましょう。冬は年ごとにきびしくなります。' },
  ] },
  { title: '食べものと体力', pages: [
    { icon: 'icon.food', title: '食事の量', text: '割り振りの上の、食料の印のボタンで変えられます。「ひかえめ」は食料が長もちしますが、体力がへります。「たっぷり」は元気になり、子も生まれやすくなります。冬の前後で使い分けましょう。' },
  ] },
  { title: '自分でねらう遊び', pages: [
    { icon: 'icon.named', title: 'ネームドの夢', text: 'ネームドは、ひとりずつ夢をもちます（「変える」か、本人をタップすると見られます）。かなうと本人の腕が上がり、知恵とみんなの体力もふえます。かなわないまま亡くなると、相棒や家族が夢を引きつぐことも。' },
    { icon: 'icon.hand', title: 'わざは週に 1 つ', text: '「投げる」「つむ」「割る」「たどる」は、1 週に 1 つだけできます。今週いちばんほしいものを選びましょう。しなくても損はありません。最高の出来なら、その仕事のネームドも腕が上がります。タイトルの「わざくらべ」で、好きなだけ練習できます。' },
    { icon: 'icon.cmd.hunt', title: '槍投げ', text: '手ごたえのある獲物を狩る週は、4 週に 1 回、自分で槍を投げられます。当てるほど、その週の狩りが有利になります。投げなくても損はありません。' },
    { icon: 'icon.cmd.scout', title: '足あとたどり', text: '偵察の「たどる」が光ったら、獣の足あとを追えます。足あとが見えて消えるので、おぼえて順に押します。まちがいは 2 回まで。うまくたどると、偵察が進み、食べものも見つかります。5 週に 1 回です。' },
    { icon: 'icon.cmd.craft', title: '石割り', text: '道具づくりの「割る」が光ったら、石を打って刃を作れます。強く打つほど鋭くなりますが、石がもたないと割れます。音をたよりに、よいところでやめましょう。作った刃は、すぐ道具になります。5 週に 1 回です。' },
    { icon: 'icon.cmd.gather', title: '木の実つみ', text: '採集の「つむ」が光ったら、10 秒の木の実つみができます。赤い実をタップし、毒きのこはよけます。うまくつむほど、その週の採集がふえます。4 週に 1 回、冬はできません。' },
    { icon: 'icon.quest', title: '今週の好機', text: 'ときどき「今週の好機」があらわれます。書かれた仕事に人を集めてターンを終えると、ほうびがもらえます。おまかせは好機を見ないので、自分で割り振りましょう。' },
    { icon: 'icon.cave', title: '洞窟たんけん', text: '野営地から、12 週に 1 回、ネームドを洞窟へ送り出せます。奥へ進むほど宝も危険もふえます。引き返せば全部、しくじれば半分だけ持ち帰ります。偵察がうまいほど安全です。' },
    { icon: 'icon.legend', title: '伝説の獣', text: 'ときどき、とても強い獣があらわれます。何週もかけて追いつめて倒すと、特別な戦利品が手に入ります。挑んでいるあいだは、狩りの食料がとれません。' },
  ] },
  { title: '部族を育てる', pages: [
    { icon: 'icon.named', title: 'ネームド', text: '★のついた名のある仲間。働くほど腕が上がり、相棒ができたり、子に腕を受け継いだりします。「変える」で仕事を決めます。' },
    { icon: 'icon.named', title: '才能', text: 'ネームドの得意な仕事が Lv3 になると、才能を 2 つから 1 つ選べます。本人が生きているあいだ、部族みんなに効きます。' },
    { icon: 'icon.camp', title: '野営地', text: '道具と素材で設備を築けます。置けるのは 3 つまでで、移住すると置いていくことになります。季節に 1 回、食料を使って「行事」も開けます。' },
    { icon: 'icon.quest', title: '季節の願い', text: '季節ごとに 1 つ、小さな目標が出ます。かなえるとほうびがもらえます。できなくても罰はありません。' },
    { icon: 'icon.blessing', title: '祖霊の加護', text: '冬を越えるたびに、ずっと続く力を 1 つ選べます。誰も欠けなければ、候補が 1 つ増えます。' },
    { icon: 'icon.blessing', title: '加護の結び', text: '決まった 2 つの加護がそろうと、もう 1 つの力が目ざめます。選ぶ画面の「結びの相手」を手がかりに、何年もかけて組み合わせを育てましょう。' },
  ] },
  { title: '外の世界と、次の物語', pages: [
    { icon: 'icon.population', title: '近くの部族', text: '偵察や移住で出会います。好きな素材を贈ると仲が深まり、親友になると盟約を結べます。盟約の力はずっと続き、移住しても離れません。' },
    { icon: 'icon.quest', title: 'シナリオ', text: 'タイトル画面から、短い物語に挑めます。いつも同じはじまりで、早さや犠牲の少なさで ★ がつきます。' },
    { icon: 'icon.chronicle', title: '形見', text: '物語が終わると、くらしぶりに合った形見を 1 つ残せます。勝っても負けても、次の部族の助けになります。' },
  ] },
];

/** 遊び方。はじめて遊ぶときは自動で開く */
export function HelpSheet() {
  if (!helpSheetOpen.value) return null;
  const close = () => {
    helpSheetOpen.value = false;
    updateSettings({ seenHelp: true });
  };
  return (
    <BottomSheet title="遊び方" onClose={close} footer={<button type="button" class="btn btn-primary btn-wide" onClick={close}>わかった！</button>}>
      {GROUPS.map((g, i) => (
        <details key={g.title} class="help-group" open={i === 0}>
          <summary>{g.title}</summary>
          <ul class="help-list">
            {g.pages.map((p) => (
              <li key={p.title}>
                <Sprite id={p.icon} size={40} />
                <span><b>{p.title}</b><small>{p.text}</small></span>
              </li>
            ))}
          </ul>
        </details>
      ))}
      <p class="help-keys">キーボード: Enter ターン終了・とじる ／ A おまかせ ／ F 4 週まで ／ 1〜9 選択肢</p>
    </BottomSheet>
  );
}
