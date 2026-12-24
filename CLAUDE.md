# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **最優先ルール**: `~/.claude/CLAUDE.md`（ユーザーのグローバル指示）を**絶対**とする。本ファイルの内容と競合する場合は、常にグローバル指示を優先すること。

## コマンド

```bash
bun run dev          # 開発サーバー (react-router dev, port 3000)
bun run build        # tsc + react-router build → dist/client/
bun run preview      # ビルド成果物の確認 (本番と同じ server.ts)
bun run lint         # Lint (vp lint .)
bun run type-check   # tsc --noEmit
bun run start        # 本番サーバー (bun run server.ts, dist/client/ を配信)
```

- **ビルドツールは素の Vite ではなく `vite-plus`（`vp` コマンド）**。`package.json` の `overrides` で `vite` を `@voidzero-dev/vite-plus-core`（Vite 8 + Rolldown + Oxc）に差し替えている。更新時は `vite-plus` と `vite-plus-core` の版をそろえる（`latest` 指定にしない）。vitest は `vite-plus` に同梱されるので依存に足さず、テストでは `vite-plus/test` から import する。CLI は `vp` を使う。
- **Lint は ESLint ではなく oxlint ベース**。ルールは `vite.config.ts` の `lint` セクションにインラインで定義（`.eslintrc` は無い）。ステージ時 `src/**/*.{ts,tsx,js,jsx}` に `vp check --fix` が走る。
- **パッケージマネージャは Bun**（`bun.lock` のみ。`package-lock.json` は廃止）。本番には Node.js を入れないので、Node 前提のスクリプトは `bun run --bun` で動くこと。テストは vitest（`bun run test` = `vp test`）。純関数は `src/utils/*.test.ts` にソースと併置する。

## アーキテクチャ

React 19 + React Router v8（フレームワークモード、`ssr: false` + `prerender`）。**開発時は `react-router dev`、本番時はビルド時に生成した HTML を Bun + Hono (`server.ts`) で静的配信**する。リクエスト時の SSR はしない。

### フロントエンド
- **ルーティング** (`src/routes.ts`, `src/routes/*`): `/`・`/infrastructure` と英語版 `/en`・`/en/infrastructure`。日英で同じモジュールを使う。**ページを増やすときは `src/routes.ts`・`react-router.config.ts` の `prerender`・`server.ts` の `PAGES`・`public/sitemap.xml` の 4 か所を揃える。**
- **状態の持ち方**: 言語は URL から決める（`src/utils/langPath.ts`、内部リンクは `localizePath()` を通す）。テーマは `<html data-theme>` が正で `useTheme` が購読する。グローバルストア無し。
- **データ駆動**: 静的コンテンツは全て `public/data/*.json`。`src/data.server.ts` がビルド時に読み、各ルートの `loader` 経由で props として渡す。**loader の戻り値は HTML にそのまま埋め込まれる**ので、そのページで表示する項目だけを返す（メールアドレス等を混ぜない）。例外は、実行時に `/api/github/repos` を取る `Projects.tsx` と、URL が事前に決まらない 404 ページ（`src/routes/not-found.tsx`。表示に要る文言・SNS・小ネタだけをビルド時に import してチャンクに入れ、`clientLoader` で言語を選ぶ。fetch はしない）。共有型は `src/types/index.ts` に集約。
- **トップの部屋** (`src/components/Room.tsx`): 物の位置・説明は `public/data/room.json`（座標は 480×256 の絵の画素）、絵は `scripts/draw-room.py` が生成する。サーバー3台の中身は `infrastructure.json` から導出。同じ絵とランプは `RoomScene.tsx` を通して構成ページの帯にも使う（切り抜き位置は `room.css`）。新しい漢字を足したら `scripts/subset-dotgothic.py` を実行する（忘れるとテストが落ちる）。
- **鯖の今の状態**: `useLiveStatus()`（`src/hooks/useLiveStatus.ts`）が 1 分ごとに `/api/live` を取り、`withLiveStatus()` が `infrastructure.json` の `status` を実際の状態で置き換える。`machines` が `null` のときは、JSON の記載どおりに出る。サーバー側は `liveStatus.ts`、集めるのは Proxmox VE ホストの `deploy/portfolio-live.py`（`deploy/README.md`）。**公開する項目を増やすときは、名前・IP・版の番号を混ぜない。**
- **部屋の昼と夜**: `<html data-sky>` が正で、テーマ（`data-theme`）とは独立。`server.ts` が HTML を返すときに今の空（`sky.ts`）を書き込み、開いている間は `/api/live` の `sky` で変わる（`src/utils/sky.ts`）。部屋・構成ページの帯・404 とエラーの猫の絵、絵の上のラベルの色は `[data-sky]` で切り替える。**場所は環境変数 `PORTFOLIO_SKY` だけに置き、リポジトリ・ページ・API に書かない。**
- **i18n**: `public/data/i18n-{ja,en}.json`。**UI 文言はハードコードせず、必ず両言語の JSON に追加する。**
- **404 とエラー画面**: 404 は `NotFoundPage.tsx`（猫は `SleepyCat.tsx`）、読み込み失敗は `ErrorPage.tsx`。エラー画面の文言だけは `public/data` ではなく `src/error-text.json`（fetch に失敗しても出せるように）。猫のコマの順番は `scripts/draw-room.py` の `CAT` と `room.css` のキーフレームで揃える。
- **AI 向けページ**: `/llms.txt` は画面を持たないルート（`src/routes/llms-txt.ts`）で、ビルド時に静的ファイルになる。本文は `src/utils/llmsTxt.ts`。ページに出していない情報（メールアドレスなど）は入れない。
- **テーマ**: `<html>` の `data-theme` を切り替え、CSS カスタムプロパティ（`--color-*`）で表現。初回描画前の適用は `src/root.tsx` のインラインスクリプト。プリレンダーされる JSX に `window` / `localStorage` / 乱数 / 現在時刻を直接使うと hydration がずれる。スタイルは `src/styles/main.css` に集約し、トップの部屋だけ `room.css`（CSS-in-JS / フレームワーク無し）。

### バックエンド（本番配信）
`server.ts` は Bun ランタイムの Hono サーバー（port 3000）。`dist/client/` の静的配信、生成済みページ（`PAGES`）、知らない URL への 404（`__spa-fallback.html`）を担当。`/api/live` は鯖の状態のファイルを読んで返す。OG 画像は個別ルートでキャッシュヘッダーを設定している。

## 規約・注意点

- **ブラウザから `public/data/` を fetch するときは必ず `getDataUrl()`（`src/utils/path.ts`）経由**。`BASE_URL` を前置してパスを解決するため、直書きしない。
- **コンポーネントは名前付きエクスポートの関数コンポーネント**。Props は各ファイルで interface / type 定義。
- TypeScript strict（`noUnusedLocals` / `noUnusedParameters` 有効）。CLAUDE 全体規約どおり `any` / `@ts-ignore` は使わない（リポジトリ全体で `any` は 0 件。oxlint が `no-explicit-any` をエラーにしている）。

## 既知の技術的負債（変更時に注意）

詳細は README の「🧰 既知の技術的負債（TODO）」を参照。要点:

- **インフラ構成図の行は JSON から導出**: `src/pages/InfrastructurePage.tsx` は `public/data/infrastructure.json` の `nodes[*].workloads` から図の行（名前・ID・並び）を自動生成する。CT/VM を増減・改名しても図は自動追従する。新規 CT は workload に `icon`（意味名）と `caption` / `caption_en` を持たせる。意味名→グリフの対応は `src/utils/infraIcons.ts`、使えるグリフはフォントサブセット（`public/fonts/subset-waras-console.py`）に含まれるものだけ（無いと豆腐になる）。凡例・構成メモは `infrastructure.json` の `diagram.legend` / `architecture_notes`、ネットワーク図の文言は i18n JSON（`net*` / `dgm*`）に別管理。
- `profile.json` の `stats` は `derive` 付きのものだけ `infrastructure.json` から自動算出し、それ以外はハードコード。**開放ポート数のようなセキュリティ上の手掛かりは載せない**。

## デプロイ運用（非自明）

**本番は自宅サーバーのみ**（GitHub Pages は不使用）:
- **自宅サーバー**: Proxmox VE 上の `/opt/portfolio` に配置し、systemd `portfolio.service` として稼働。Cloudflare Tunnel → Anubis → Hono（リバースプロキシは挟まない）の経路で **`portfolio.warasugi.com`**（メインドメイン）を配信。GitHub へは**このホストから push する**運用なので、リモートが常に最新とは限らない。本番反映は `git pull` → `bun install --frozen-lockfile` → `bun run --bun build` → `systemctl restart portfolio.service`。Hono は `127.0.0.1:3000` だけで待ち受ける。
- **snake SVG**: contribution snake はプロフィールリポジトリ（warasugitewara/warasugitewara）の raw URL を `Snake.tsx` が直接参照。本リポジトリでの生成・配信は廃止済み。