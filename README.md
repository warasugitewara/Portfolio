# warasugi — Portfolio

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite+](https://img.shields.io/badge/Vite%2B-Vite%208%20%C2%B7%20Rolldown%20%C2%B7%20Oxc-646CFF?logo=vite&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-Hono-000000?logo=bun&logoColor=white)
![Self-hosted](https://img.shields.io/badge/Deploy-Self--hosted%20(Proxmox)-E57000?logo=proxmox&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

自宅の部屋を触って読む、ドット絵の個人ポートフォリオ。React 19 + TypeScript を **Vite+（Rolldown / Oxc）** でビルドし、自宅サーバー上の **Bun + Hono** で配信しています。

🌐 **公開サイト**: https://portfolio.warasugi.com
🔗 **GitHub**: https://github.com/warasugitewara

---

## ✨ 特徴

- **部屋になっているトップ** — 置いてある物を押すと、その話が出る。3台のランプとサービス一覧は `infrastructure.json` の実データから組み立てる
- **本物の鯖と連動** — ランプは CT / VM の今の稼働状態で光り、鯖に負荷がかかると猫が起きる。フッターには、そのページを返した Dell の CPU・温度・稼働日数・UPS の負荷が出る。仕組みは [`deploy/README.md`](deploy/README.md)
- **自前ホストの書体** — 見出しは DotGothic16、数字とアイコンは HackGen Console NF（別名 `Waras Console`）、本文は IBM Plex Sans。どれもサブセットで外部 CDN 無し。日本語の本文はシステムフォント
- **部屋の昼と夜** — 部屋の絵は、日の出と日の入りの時刻に合わせて変わる。テーマとは別
- **ダーク / ライトのテーマ** ＆ **日本語 / 英語**（英語版は `/en`、テーマは `localStorage` で保持）
- **モバイルファースト** — スマホ〜PC まで破綻しないレスポンシブ
- **データ駆動** — 静的コンテンツは `public/data/*.json`、リポジトリ一覧は GitHub API から動的取得
- **自作鯖（ホームラボ）ページ** — Proxmox VE 3ノードクラスター（OPNsense 中核）の構成を図付きで解説
- **高速ビルド** — Rolldown / Oxc によりサブ秒でビルド完了

## 🛠 技術スタック

| レイヤー | 技術 |
|---|---|
| フレームワーク | React 19 + TypeScript 7（strict） |
| ビルドツール | Vite+（Vite 8 + Rolldown + Oxc） |
| Lint | oxlint（`vite.config.ts` にインライン設定） |
| ルーティング | React Router v8 フレームワークモード（ビルド時プリレンダー、実行時 SSR なし） |
| スタイル | CSS カスタムプロパティ（フレームワーク / CSS-in-JS なし） |
| データ | `public/data/*.json` + GitHub API |
| i18n | URL で決定（`/` = 日本語、`/en` = 英語） |
| ランタイム | Bun |
| サーバー | Hono（生成済み HTML の静的配信 + 404 フォールバック） |
| ボット対策 | Anubis（Cloudflare Tunnel の直後に配置） |
| 公開 | Cloudflare Tunnel（TLS 終端） |
| ホスティング | 自宅 Proxmox VE（systemd `portfolio.service`） |

## ⚡ コマンド

| コマンド | 説明 |
|---|---|
| `bun run dev` | 開発サーバー（React Router + Vite+, port 3000） |
| `bun run build` | 型チェック＋本番ビルド（`tsc -b && react-router build` → `dist/client/`） |
| `bun run preview` | ビルド成果物のローカル確認（本番と同じ `server.ts`） |
| `bun run type-check` | 型チェックのみ（`tsc -b --noEmit`） |
| `bun run lint` | Lint（`vp lint .`） |
| `bun run start` | 本番配信（Bun + Hono, `server.ts`） |

```bash
bun install      # 依存関係のインストール
bun run dev      # 開発開始
```

## 🏗 アーキテクチャ

- **フロントエンド** — React 19 + React Router。`/`・`/infrastructure` と英語版 `/en`・`/en/infrastructure` をビルド時に HTML へ書き出し、ブラウザで hydration する。ルート定義は `src/routes.ts`、各ルートの `loader`（ビルド時に実行）は `src/data.server.ts` の関数を呼び、データを props でページへ渡す。共有型は `src/types/index.ts` に集約。
- **バックエンド（本番配信）** — `server.ts` の Bun ランタイム Hono サーバー（port 3000）が `dist/client/` を静的配信する。知らない URL には `__spa-fallback.html` を 404 で返し、ブラウザ側で 404 ページを描画する。
- **データ** — `public/data/*.json` をビルド時に読み込み、ページごとに必要な分・その言語の分だけを HTML に埋め込む（**JSON を変えたら再ビルドが必要**）。リポジトリ一覧のみ、実行時に `/api/github/repos`（Hono のプロキシ）から取得。

## 🚀 デプロイ

**本番は自宅サーバーのみ**（GitHub Pages は不使用）。

- **サービス**: `portfolio.service`（systemd）— `bun run start` で Hono サーバーを起動（127.0.0.1:3000。Anubis からのみ受ける）
- **公開経路**: Cloudflare Tunnel → Anubis（port 3001）→ Hono（port 3000）。リバースプロキシは挟まない
  - TLS は Cloudflare 側で終端。Anubis は `CF-Connecting-IP` を接続元 IP として読む
- **反映手順**: `git pull` → `bun install --frozen-lockfile` → `bun run --bun build` → `systemctl restart portfolio.service`（本番に Node.js は入れない）
- **鯖の今の状態**: Dell の `portfolio-live.timer` が 1 分ごとに CT へファイルを渡し、`/api/live` が読む。入れ方と止め方は [`deploy/README.md`](deploy/README.md)
- **部屋の昼と夜**: `sky.ts` が今の太陽の高さを計算する（外部 API は使わない）。場所は環境変数 `PORTFOLIO_SKY`（`緯度,経度`）で決め、無ければ東京。どこかはページにも API にも出さない
- **Snake SVG**: contribution snake はプロフィールリポジトリ（warasugitewara/warasugitewara）で生成された SVG の raw URL を直接表示（本リポジトリでの生成は廃止）。

## 📝 コンテンツ更新

静的な文言・プロフィール・スキル・インフラ情報は `public/data/` の JSON を編集して更新します。UI 文言は `i18n-{ja,en}.json` に **両言語** で追加してください。

**部屋**: 置いてある物と説明は `public/data/room.json`、絵は `scripts/draw-room.py`（Pillow）が `src/assets/room/` に書き出します。物を動かすときは両方の座標を揃えてください。

**ドット書体**: 新しい漢字を使ったら `scripts/subset-dotgothic.py` で書体を作り直します。忘れると `src/utils/room.test.ts` が失敗します。

**404 とエラー画面**: 猫のコマは `scripts/draw-room.py` が `cat-*.png` と `unplugged-*.png` に書き出し、`room.css` のキーフレームが順に見せます。エラー画面の文言は、データを取得できないときにも出せるよう `src/error-text.json` に置いてあります。

**AI 向けの要約**: `/llms.txt` はビルド時に `src/utils/llmsTxt.ts` が `public/data/*.json` から作ります。本番の Anubis は、このパスだけ AI のアクセスも通します。

**OG カード画像**: `public/og-image.png`（1200×630）は、夜の部屋を 1200px 幅で撮り、右上に名前を入れて減色したものです。

## 🧰 既知の技術的負債（TODO）

2026-07 のコードレビューで確認済みの改善項目。対応時はこの項目を削除すること。

- [x] ~~**インフラ構成図のデータ一元化**~~ — 対応済み。`InfrastructurePage.tsx` は `infrastructure.json` の `nodes[*].workloads` から図の行を導出する（アイコン名と短キャプションも各 workload の `icon` / `caption` に持つ）。CT/VM の増減・改名は図に自動反映される。
- [x] ~~**`*_ja` 言語フォールバックの共通化**~~ — 対応済み。`src/utils/pickLang.ts` に統一。
- [x] ~~**Hero スタッツの自動算出**~~ — 対応済み。`profile.json` の `stats` は `derive` キーで `infrastructure.json` から導出する（`src/utils/infraStats.ts`）。
- [x] ~~**構成図の座標が固定リテラル**~~ — 対応済み。`src/utils/dgmGeometry.ts` がワークロード件数から縦位置を算出する。
- [x] ~~**i18n に CT 番号・HW 諸元がベタ書き**~~ — 対応済み。注記と凡例は `infrastructure.json` 側に移した。`src/utils/i18nParity.test.ts` が再発を検出する。
- [ ] **`infrastructure.css` の生 px/rem** — `--space-*` / `--radius-*` を使っていない箇所が残る。ただし **SVG 内の `font-size` はトークン化しない**（SVG 座標系の px と CSS の rem は意味が違い、倍率計算が壊れる）。

## 🗒 変更履歴

- **2026-12-24**: トップの部屋を本物の鯖と連動 — ランプを CT / VM の今の稼働状態で光らせ、負荷が高いと猫が起きるように。フッターに、ページを返した Dell の様子を `$ uptime` として追加。Dell 側の `portfolio-live.timer` を入れるまで、または鯖が答えないときは、これまでどおり JSON の記載を表示（`server.ts` を変更したので反映時は再起動が必要）。部屋の絵の昼と夜は、テーマから切り離して実際の日の出・日の入りに合わせ、テーマの切り替えはページの色だけを変えるように
- **2026-12-23**: 見直しで見つかった点を修正 — `/#contact` などを直接開いたとき、上の GitHub 一覧が読み込まれて位置がずれても目的の節に合わせ直すように。英語版の資格・スキル・使っているものを英訳し、GitHub の説明が日本語のリポジトリは英語版では説明を出さないように。JP-MuseHeart-MusicBot の技術名を disnake に訂正。プロジェクト一覧の更新日を最後の push の日（`pushed_at`）に変更。404 は文言をビルド時に取り込んで追加の読み込みをなくし、待ち時間の「Loading...」をターミナルの 1 行目に置き換え。プロフィールの学歴・所在地の欄を外し、トップの見出しから地名を外した。開発の考え方から「エッジ対応」の項目と「CLI志向」の標語めいた一文を外し、残り 5 項目で最後の行に空きが出ないよう並べ方を調整
- **2026-12-22**: 見た目を全面刷新 — トップを、押して読むドット絵の部屋に変更。テーマは夜と昼に。スイッチを押すと、このページが届く道とネットワークの考え方が見える。構成ページと 404 も同じ部屋の絵に揃え、構成ページの英語版に残っていた日本語を翻訳。AI アシスタント向けの `/llms.txt` を追加
- **2026-12-22**: React Router v8 のフレームワークモードへ移行し、全ページをビルド時にプリレンダー。英語版に独立した URL（`/en`）を用意し、canonical / hreflang / OGP とサイトマップをページごとに設定。言語は URL で決まるようになり、前回選んだ言語の記憶は廃止
- **2026-12-22**: 依存を更新 — Vite+ 1.11、Hono 5（Bun 用アダプタは `@hono/bun` に分離）、TypeScript 7、React 19.3。未使用の ESLint 関連パッケージを削除
- **2026-12-22**: 掲載情報を更新 — 友人の Minecraft 配信用 CT（HP-1 CT702）、ノード間の専用網、restic による定期バックアップを追加。CT のディスク容量が GB の値のまま GiB と表示されていたのを修正。作品に Quartz へのコントリビュートと自作キーボード Phantom60+（設計段階）、資格にガス溶接技能講習の修了を追加
- **2026-12-15**: 掲載情報を更新 — 身内向け Minecraft 鯖（HP-2 CT300、別拠点の Velocity から WireGuard 経由）と VOICEVOX の CPU 版予備エンジン（HP-1 CT602）を追加、開発機 W-dev-pc の別拠点への移設と WireGuard の端末別アクセス制御を反映。作品に「地下工場クリッカー」を追加し、Paper プラグイン（Wara's Elevators の Folia 対応・Modrinth / CurseForge 自動公開）・スキル・使っているもの（音楽制作）を更新。フッターに自宅鯖の小ネタを 1 行ずつ出す `$ fortune` を追加（`public/data/fortunes.json`）。存在しない URL はターミナル風の 404 ページ（`command not found`）を 404 ステータスで返すように変更（`server.ts` を変更したので反映時は再起動が必要）。作品に単語暗記アプリ「Tango」（`tango.warasugi.com`）を追加。インフラページの「運用・監視」に、今の運用（監視・更新・バックアップ・記録）を「運用の決まりごと」として表示
- **2026-10-24**: インフラ情報を更新 — MeTube（CT302）・media-server（CT701）を HP-1 へ移設、隔離した検証用 VM を追加、mc-backup（CT100）を停止中として再掲、拠点間 VPN ルーターの L2TP 廃止を反映。公開経路から Caddy を外した
- **2026-10-14**: インフラ情報を更新 — Minecraft 一式（ベアメタル鯖・Velocity CT301・mc-backup CT100）を撤去し、ベアメタル機を Arch Linux 開発機 W-dev-pc として掲載。homepage ダッシュボード（CT110）・UPS（NUT）・VPN（WireGuard / IPsec）を追加。開放ポート数の記載をやめ、Hero のスタッツを差し替え
- **2026-09-21**: デザイン刷新 — 配色を銅アクセントの「図面と計器盤」へ変更、タイポスケール導入、アイコンを絵文字から Nerd Font グリフへ統一、ヒーローを写真からクラスター盤面へ置換（起動アニメーションは廃止）、`使っているもの` 節を新設
- **2026-09-20**: 掲載情報を Proxmox 実データ（`pvesh`）で再構築 — CT の改名・移設・新設・廃止を反映し、`infrastructure.json` のスキーマを構造化。`DGM_META` を廃止して構成図を JSON 駆動に
- **2026-07-15**: 旧ドメイン `wc.f5.si` の参照を完全撤去 — OG / Twitter カードを `portfolio.warasugi.com` + PNG 画像（`og-image.png` を新規生成）に統一、canonical 追加、GitHub Pages 用 SPA リダイレクトスクリプトを削除。X リンクを新アカウント `@WARASUGI7` に更新
- **2026-07-12**: Minecraft をベアメタル専用機へ移行（Kasm WS 廃止・ハード転用）— HP-2 CT100 に DriveBackupV2 バックアップサーバー + FileBrowser を新設し、インフラページへ反映。ZenNotes CT を廃止（メモ・ノートは Google Keep / Discord / GitHub / 物理へ移行）
- **2026-07**: 全面刷新 — TypeScript 6.0 化・CLI 風デザイン洗練・モバイル対応・自宅鯖構成を実態（OPNsense 中核 / 隔離 Kasm WS）へ更新・GitHub Pages 廃止
- **2026-04-24**: Vite+ 移行 — Vite 8 + Rolldown + Oxlint（ビルド ~2.6s → サブ秒）
- **2026-04-23**: Cloudflare Tunnel 対応 — `portfolio.warasugi.com` をメインドメインに移行
- **2026-03-02**: GitHub Pages → 自宅鯖セルフホスティング移行、Hono 導入

## 📄 ライセンス

MIT
