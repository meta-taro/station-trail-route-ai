# Roadmap

学習・検証目的でのフェーズ計画。各フェーズはテスト可能・レビュー可能な最小単位に切る。

## Phase 0: 初期セットアップ (完了 2026-05-19)

- [x] LICENSE
- [x] CLAUDE.md (AI エージェント規約)
- [x] .claude/ ディレクトリ (project-status / roadmap / decisions / issues)
- [x] README.md (プロジェクト概要・アーキテクチャ・技術スタック)
- [x] docs/architecture.md (詳細なアーキテクチャ図とデータフロー)
- [x] .gitignore
- [x] .gitattributes (改行コード LF 固定)

## Phase 1: モノレポ基盤

- [ ] ディレクトリ構造の確定 (`frontend/`, `edge/`, `backend/`, `docs/`)
- [ ] pnpm workspace 設定 (frontend / edge)
- [ ] Python (backend) のパッケージマネージャ選定と pyproject.toml
- [ ] husky + lint-staged による pre-commit hook
- [ ] GitHub Actions の最小 CI (lint / typecheck / test)

## Phase 2: RAG 最小パイプライン

- [ ] backend: FastAPI の起動雛形
- [ ] backend: LangChain による LLM 抽象化レイヤ (Mistral ローカル想定)
- [ ] backend: ベクトル DB 接続 (pgvector または OpenSearch KNN — フェーズ内で確定)
- [ ] backend: ダミーデータ (店舗・ルート) 生成スクリプト
- [ ] backend: 埋め込み → 検索 → LLM 応答の縦串実装
- [ ] backend: pytest による単体テスト

## Phase 3: Edge API

- [ ] edge: Hono + Cloudflare Workers の起動雛形
- [ ] edge: backend へのプロキシと認証中継
- [ ] edge: レート制限 (Redis または Cloudflare KV)
- [ ] edge: Vitest による単体テスト

## Phase 4: Frontend

- [ ] frontend: Next.js + TypeScript + Tailwind の起動雛形
- [ ] frontend: チャット UI の最小実装
- [ ] frontend: edge API への接続
- [ ] frontend: Vitest + React Testing Library
- [ ] frontend: Playwright による E2E
- [ ] DESIGN.md (UI ガイドライン)

## Phase 5: マルチストレージ統合

- [ ] OLTP: Turso / libSQL 接続
- [ ] キャッシュ: Redis 接続
- [ ] 全文検索: OpenSearch 接続
- [ ] 分析: DuckDB バッチ処理スクリプト

## Phase 6: LLM 切替検証

- [ ] Llama への差し替え検証
- [ ] Claude / OpenAI への差し替え検証
- [ ] 評価ハーネスによる A/B 比較

## Phase 7: エージェント化

- [ ] LangGraph によるエージェントフロー
- [ ] ツール定義 (検索・推薦・ランキング)
- [ ] エージェント実行のトレース・ログ

## Phase 8: 発展課題

- [ ] スクレイピングによるデータ収集自動化
- [ ] 検索ランキング最適化
- [ ] Cloudflare ベースのスケーラブル配置最適化
