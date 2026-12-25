# tiny sapiens

原始時代の小さな部族を導く、スマホ向けのターン制サバイバルゲームです。
食料・道具・知恵をやりくりして、部族を絶滅させずに「農耕」を発明し、新石器時代を目指します。
かわいい見た目ですが、油断するとあっさり絶滅します。

- 冬を越えるたびに選ぶ「祖霊の加護」、土地に築く設備、何週もかけて追う伝説の獣
- 季節ごとの行事と小さな願い
- 近くの部族との交易・贈り物・盟約と、部族を束ねて勝つ「大集会」
- 勝ったあとも、冷えていく大地で同じ部族を見守りつづけられる「つづき」
- 実績で増える部族の起源と、起源と試練が日替わりの「今日の部族」
- 遊ぶたびに埋まる図鑑と歴代の記録、終了画面に描かれる部族の壁画
- 一度勝つと選べる「試練」。不利な条件を重ねるほど、得点の倍率が上がります
- ホーム画面に追加すれば、オフラインでも遊べます

## 開発

```sh
npm install
npm run dev      # 開発サーバー
npm test         # テスト
npm run build    # 型チェック + 本番ビルド（dist/）
```

`main` ブランチへの push で、GitHub Pages へ自動デプロイされます（`.github/workflows/deploy.yml`）。

## フォルダ構成

詳しい仕様は [docs/SPEC.md](docs/SPEC.md) を見てください。

- `src/core/` ゲームロジック（純粋関数。DOM や UI に依存しない）
- `src/data/` コマンド・発明・イベント・天候などのマスタデータと調整値
- `src/persistence/` localStorage への自動セーブ
- `src/ui/` Preact の画面・部品、状態管理（`store.ts`）
- `src/ui/art/` イラスト（`Sprite.tsx` が唯一の描画入口）
- `src/styles/` CSS

## イラストを PNG に差し替える

イラストはすべて自作の SVG です。差し替えは次の手順で行えます。

1. `src/ui/art/registry.ts` の対象 id に `png` のパスを足す（例: `'member.adult': { svg: MemberAdult, png: adultPng }`）
2. `src/ui/art/config.ts` の `ART_MODE` を `'png'` にする

`png` を書いていない id は、`ART_MODE` が `'png'` でも SVG で表示されます。

## ライセンス

MIT（[LICENSE](LICENSE)）。ゲーム内のイラストはすべてこのプロジェクト用に描いたオリジナルで、外部の素材は使っていません。
