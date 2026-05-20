# Project Status

現在のフェーズと作業状況を記録する。セッション終了時に AI エージェントが更新する。

## 現在のフェーズ

**Phase 1: モノレポ基盤** (進行中 / 2026-05-19 着手)

Phase 0 (初期セットアップ) は 2026-05-19 に完了。

Phase 1 はハイブリッド戦略 D (DEC-012) に従い、インフラ整備 (workspace / Biome / hook / CI) は `develop` 直 commit、subproject scaffolding (backend / frontend / edge) は `feature/*` ブランチ → PR で進める。インフラ整備は Issue 003 で管理。

## 完了

### Phase 0: 初期セットアップ (完了 2026-05-19)

- [x] LICENSE (MIT)
- [x] CLAUDE.md (AI エージェント規約)
- [x] .claude/project-status.md (本ファイル)
- [x] .claude/roadmap.md (フェーズ計画)
- [x] .claude/decisions.md (技術選定記録、DEC-001 〜 DEC-011)
- [x] .claude/issues/001-initial-setup.md (Issue 001)
- [x] .claude/issues/002-phase-0-docs.md (Issue 002)
- [x] .gitignore
- [x] .gitattributes
- [x] README.md
- [x] docs/architecture.md

## 進行中

### Phase 1: モノレポ基盤 (進行中 2026-05-19 〜)

- [x] Issue 003: インフラ整備 (`develop` 直 commit) — 完了 2026-05-20
  - [x] pnpm workspace + corepack 固定
  - [x] Biome 導入
  - [x] husky + lint-staged + commitlint
  - [x] GitHub Actions 最小 CI
- [ ] backend scaffolding (`feature/backend-skeleton` → PR)
- [ ] frontend scaffolding (`feature/frontend-skeleton` → PR)
- [ ] edge scaffolding (`feature/edge-skeleton` → PR)

## 次に行うこと (Phase 1: モノレポ基盤)

- [ ] ディレクトリ構造の確定 (`frontend/` / `edge/` / `backend/` / `docs/`)
- [ ] pnpm workspace 設定 (frontend / edge)
- [ ] Python (backend) のパッケージマネージャ選定と pyproject.toml
- [ ] husky + lint-staged による pre-commit hook
- [ ] GitHub Actions の最小 CI (lint / typecheck / test)

Phase 1 着手前に確認したい事項:

- 着手順序 (backend スケルトンから / インフラ整備から)
- Python パッケージマネージャの選定 (uv / poetry / pdm / rye のいずれか)
- CI のホスティング (GitHub Actions で確定するか)
- frontend / edge へのヘキサゴナル原則適用範囲 (DEC-011 の保留事項)
- ブランチ運用 (Git Flow ベース? feature/* → develop → main のフロー想定?)

## 既知の未確定事項

- ベクトル検索 (pgvector / OpenSearch KNN) — `decisions.md` DEC-005、Phase 2 で確定
- Mistral ローカル実行環境 — `decisions.md` DEC-007、Phase 2 で確定
- OpenSearch ホスティング — `decisions.md` DEC-004、Phase 5 で確定
- Redis ホスティング — `decisions.md` DEC-003、Phase 3 で確定
- Python パッケージマネージャ — Phase 1 で確定
- frontend / edge へのヘキサゴナル原則適用範囲 — Phase 1 で確定

## 注意点

- 公開リポジトリのため、コミット・コメント・ドキュメントに個人情報を含めない。
- フェーズが完了したら `.claude/roadmap.md` の該当チェックボックスを更新する。
- 技術判断を変更した場合は `.claude/decisions.md` に追記する (既存決定の改変は事前確認)。
