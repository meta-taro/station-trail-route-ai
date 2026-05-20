# 003: Phase 1 モノレポ基盤 (インフラ整備)

## 目的

モノレポとしての足場 (pnpm workspace / Biome / pre-commit hook / CI) を `develop` 上に直接整備し、後続の subproject scaffolding (backend / frontend / edge) を feature ブランチで進められる状態にする。

DEC-012 (Git Flow + ハイブリッド戦略 D) に従い、本 Issue で扱うインフラ系の変更は `develop` 直 commit、subproject scaffolding は別 Issue で `feature/*` ブランチを切って PR 経由で develop にマージする。

## 作業内容

### develop 直 commit (本 Issue)

- [x] root `package.json` + `pnpm-workspace.yaml` + `.npmrc` を追加し、pnpm を corepack 経由で固定
- [x] Biome を導入 (`biome.json` + devDependency)。frontend / edge / docs 配下を対象、backend (Python) は除外
- [x] husky + lint-staged + commitlint を導入し、pre-commit / commit-msg hook を有効化
- [x] GitHub Actions の最小 CI (`.github/workflows/ci.yml`) を追加 (lint / typecheck / test の足場、各ジョブは初期は空でも可)

### feature ブランチ (別 Issue で扱う)

- backend: `pyproject.toml` (uv) + Hexagonal 雛形 + pytest + ruff + mypy
- frontend: Next.js + Vitest + FSD 雛形
- edge: Hono on Cloudflare Workers + Vitest

## 完了条件

- `corepack enable && pnpm install --frozen-lockfile` がローカルで成功する
- `pnpm-lock.yaml` が生成され、`package-lock.json` / `yarn.lock` は存在しない
- `pnpm biome check .` が成功する (対象が空でもエラーなし)
- 任意のコミット時に commitlint と lint-staged が動作する
- GitHub Actions の CI ワークフローが構文エラーなく定義されている (PR 作成時に検証)

## 確認コマンド

```bash
node --version                       # >= 22 系
corepack --version
pnpm --version                       # packageManager と一致
pnpm install --frozen-lockfile
pnpm biome check .
```

## 作業ログ

- 2026-05-19: Issue 起票。Phase 1 インフラ整備を develop 上で開始する。
- 2026-05-19: pnpm workspace + corepack 固定を追加 (`package.json` / `pnpm-workspace.yaml` / `.npmrc` / `pnpm-lock.yaml`)。
- 2026-05-19: ローカルの TLS エラー (Norton SSL inspection) を切り分け、`NODE_EXTRA_CA_CERTS` で解決 (リポジトリ外、ユーザー環境変数で永続化)。
- 2026-05-19: Biome 1.9.4 を devDependency として導入。`biome.json` を追加し、`backend/` を除外設定。`pnpm.minimumReleaseAge` を 1440 → 10080 (7 日) に強化、DEC-001 に運用ルール追記。`pnpm-workspace.yaml` の `allowBuilds` で Biome の install-script を false (実行禁止) とした。
- 2026-05-19: husky 9.1.7 + lint-staged 15.2.10 + @commitlint/cli & config-conventional 19.5.0 を導入。`.husky/pre-commit` で `lint-staged` を、`.husky/commit-msg` で `commitlint` を実行。`commitlint.config.mjs` で Conventional Commits prefix を強制 (subject の日本語を許容)。`package.json` の `prepare: husky` で hook 自動セットアップ。commitlint の stdin テストで動作確認済み。
- 2026-05-20: `.github/workflows/ci.yml` を追加。`develop` / `main` への push と PR でトリガ。最小ジョブは `node-lint` (pnpm install --frozen-lockfile → pnpm biome check)。subproject が揃った後に typecheck / test / python 系ジョブを追加するためのコメントを残した。`permissions: contents: read` で token を read-only に絞り、`concurrency` で連続 push 時の古いランを cancel する設定を入れた。Phase 1 のインフラ整備 (Issue 003) を完了。
