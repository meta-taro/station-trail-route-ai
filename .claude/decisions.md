# Technical Decisions

技術選定と設計判断の記録。追記は自由、既存決定の改変は事前確認が必要。

## DEC-001: パッケージマネージャ (Node.js) = pnpm

- **選定**: pnpm
- **却下**: npm, yarn (classic)
- **理由**:
  - ディスク効率と install 速度
  - monorepo との相性
  - lockfile による依存固定
  - `packageManager` フィールドで corepack 経由のバージョン固定が可能
  - **サプライチェーン攻撃対策の組み込み機能** (主要な採用動機の一つ): `minimumReleaseAge` で公開直後パッケージを自動隔離、`onlyBuiltDependencies` で install-script 実行をホワイトリスト制御、phantom dependency の排除
- **運用ルール (サプライチェーン対策)**:
  - `npm` CLI コマンドは一切実行しない (`npm install` / `npm config` / `npm audit` すべて NG)。pnpm で代替する。
  - `package.json` の `pnpm.minimumReleaseAge` は **10080 (7 日)** をデフォルトとする。npm エコシステムへの近年のサプライチェーン攻撃 (例: 2025 年の chalk/debug ハイジャック等) を踏まえ、公開直後の悪意ある版を踏まないように 24h では短いと判断。
  - `pnpm.onlyBuiltDependencies` は空 `[]` を維持。ビルドが必要なパッケージは個別に追加する。
  - 新規依存追加時はバージョンを厳密 pin (`^`/`~` を避ける) し、メンテナと最近の活動を確認する。
- **日付**: 2026-05-19 (運用ルール追記 同日)

## DEC-002: OLTP メイン DB = Turso / libSQL

- **選定**: Turso (libSQL)
- **却下**: Cloudflare D1, Supabase PostgreSQL
- **理由**:
  - Cloudflare Workers との親和性
  - 軽量・高速なトランザクション処理
  - SQLite 系の運用容易性
- **未解決**: pgvector を採用する場合は Postgres が別途必要になり Turso と二系統運用になる。`DEC-005` で対応方針を決める。
- **日付**: 2026-05-19

## DEC-003: キャッシュ / レート制限 = Redis

- **選定**: Redis
- **用途**: レスポンスキャッシュ / レート制限 / セッション・一時データ管理
- **未確定**: ホスティング (Cloudflare Workers から触る場合は Upstash Redis REST が候補)
- **日付**: 2026-05-19

## DEC-004: 全文・条件検索 = OpenSearch

- **選定**: OpenSearch
- **却下**: Elasticsearch, Meilisearch, Typesense
- **理由**:
  - 全文検索 (名称 / エリア / 特徴)
  - 条件検索 (距離 / 標高差 / カテゴリ)
  - スコアリング・ランキング
  - KNN 検索によりベクトル検索の兼用が可能 (`DEC-005` 参照)
- **未確定**: ホスティング (AWS OpenSearch Service / Bonsai / セルフホスト)
- **日付**: 2026-05-19

## DEC-005: ベクトル検索 = 未確定 (pgvector または OpenSearch KNN)

- **候補 A**: pgvector (Postgres を別途運用、Turso と二系統)
- **候補 B**: OpenSearch KNN (検索系を OpenSearch に一本化)
- **判断保留理由**: Phase 2 (RAG 最小パイプライン) で実装方針を確定する。学習目的を踏まえ、両方を試す可能性も残す。
- **日付**: 2026-05-19

## DEC-006: 分析・バッチ処理 = DuckDB

- **選定**: DuckDB
- **用途**: ログ集計、CSV / Parquet 処理、分析クエリ
- **方針**: 本番リクエストパスには出さず、バッチ・分析専用とする。
- **日付**: 2026-05-19

## DEC-007: LLM 抽象化 = LangChain BaseChatModel

- **選定**: LangChain の `BaseChatModel` 抽象を基盤とし、プロバイダを差し替え可能にする。
- **対象プロバイダ**: Mistral (ローカル / 開発)、Llama (差し替え検証)、Claude、OpenAI
- **未確定**: Mistral ローカル実行環境 (Ollama / vLLM / llama.cpp)
- **方針**: 抽象化レイヤでは「ストリーミング・tool calling・JSON モード」の最小公倍数のみを使用する。
- **日付**: 2026-05-19

## DEC-008: エージェント基盤 = LangGraph

- **選定**: LangGraph
- **理由**: ツール呼び出しを含むマルチステップエージェントフローを構築するため。
- **日付**: 2026-05-19

## DEC-009: Frontend スタック = Next.js + TypeScript + Tailwind

- **選定**: Next.js (App Router 想定), TypeScript, Tailwind CSS
- **理由**: モダンかつ実務的。Edge API (Hono / Workers) との接続が想定範囲。
- **日付**: 2026-05-19

## DEC-010: Edge API スタック = Hono on Cloudflare Workers

- **選定**: Hono + Cloudflare Workers
- **理由**: 軽量、エッジ実行、Turso との親和性。
- **日付**: 2026-05-19

## DEC-011: アーキテクチャ = Hexagonal (Ports & Adapters) + DDD タクティカル

- **選定**:
  - 構造の骨格: Hexagonal Architecture (Ports & Adapters / Clean Architecture と同義)
  - ドメイン層: DDD タクティカルパターン (Entity / Value Object / Aggregate / Repository / Domain Service)
- **不採用**:
  - DDD ストラテジック (Bounded Context) — 単一チーム・単一ドメインの学習リポジトリでは儀式コストに見合わない。将来規模が拡大した場合に再検討。
  - CQRS / Event Sourcing — 同上、現フェーズでは過剰。
- **適用範囲**: backend (FastAPI / Python) を主対象。frontend / edge への適用方針は Phase 1 で別途決定する。
- **理由**:
  - マルチストレージ (Turso / Redis / OpenSearch / DuckDB) を Adapter として整理でき、追加・差し替えが機械的に行える。
  - LLM 抽象化 (DEC-007) と相性が良い (`LLMProvider` ポート + プロバイダ別 Adapter)。
  - ドメインロジックがインフラから独立し、テスタビリティが高い (TDD と直結)。
  - 公開ポートフォリオとして、アーキテクチャ意図の言語化に向く。
- **ディレクトリ構造の素案 (backend/)**:

  ```
  backend/
  ├── domain/          Entity / Value Object / Aggregate (純粋なビジネスロジック、外部依存無し)
  ├── application/     Use Case / Application Service (ドメインを組み合わせるオーケストレーション層)
  ├── ports/           インターフェース定義 (LLMProvider / StoreRepository / SearchPort / CachePort / ...)
  ├── adapters/
  │   ├── inbound/     FastAPI ルーター・リクエスト/レスポンス スキーマ
  │   └── outbound/    Turso / Redis / OpenSearch / DuckDB / 各 LLM プロバイダ実装
  └── tests/
      ├── domain/      ドメイン層単体テスト (高速・モック不要)
      ├── application/ ユースケース単体テスト (ポートを fake で差し替え)
      └── adapters/    Adapter 結合テスト (実依存・Testcontainers 等)
  ```

- **依存方向のルール**:
  - `domain` は外部に依存しない (pure domain)。
  - `application` は `domain` と `ports` のみに依存する。
  - `adapters` は `ports` を実装し、`domain` / `application` を内側として参照する。
  - 依存は **外側 → 内側のみ**。逆方向の依存は禁止 (依存性逆転の原則)。
- **テスト戦略**:
  - `domain` / `application` はインフラ非依存の高速単体テスト中心 (ポートを fake / stub で差し替え)。
  - `adapters/outbound` は Testcontainers 等で実依存に近い結合テスト。
  - `adapters/inbound` は FastAPI TestClient による API 結合テスト。
- **日付**: 2026-05-19

## DEC-012: ブランチ運用 = Git Flow + PR-based develop→main

- **基本フロー**: `feature/*` → `develop` → `main`
- **マージ規則**:
  - `feature/* → develop`: 直接マージ可 (規模が小さい変更の場合)
  - **`develop → main`: 必ず PR を経由する**
- **CI/CD 想定**:
  - `develop` への push → staging 環境へ自動デプロイ
  - `main` への push (PR マージ起点) → 本番環境へ自動デプロイ
- **AI の責務**:
  - commit は `develop` または `feature/*` ブランチで行う。
  - push は人間が行う (CLAUDE.md Git Rules と一致)。
- **日付**: 2026-05-19

## DEC-013: Python パッケージマネージャ = uv

- **選定**: uv (Astral 製)
- **却下**:
  - poetry: 成熟しているが momentum 鈍化、依存数も多い
  - pdm: PEP 準拠だがコミュニティ規模が小さい
  - rye: uv に開発リソースが統合済み
  - pip + venv: lockfile が標準でなく依存固定が弱い
- **理由**:
  - Rust 実装で install / resolve が高速
  - Ruff (Astral 製) とのエコシステム統一感
  - 2025 年以降の標準候補として急成長中
  - `pyproject.toml` (PEP 621) + `uv.lock` で再現性を担保
  - サプライチェーン観点で信頼性が高い (Astral によるメンテナンス)
- **運用**:
  - 依存セットアップ: `uv sync`
  - スクリプト実行: `uv run <cmd>`
  - CI: `uv sync --frozen` でロック固定
- **日付**: 2026-05-19

## DEC-014: アーキテクチャ適用範囲 (全レイヤ)

各サブプロジェクトに適用するアーキテクチャパターン:

- **backend (FastAPI)**: Hexagonal (Ports & Adapters) + DDD タクティカル (DEC-011 既決)
- **frontend (Next.js)**: **Feature-Sliced Design (FSD)**
  - 階層: `app / pages / widgets / features / entities / shared`
  - 上位 → 下位の一方向依存。下位から上位は参照禁止。
  - features 同士の直接参照を禁止し、`shared` / `entities` 経由で連携する。
  - React/Next.js コミュニティで 2024 年以降標準化が進む構造。
- **edge (Hono on Workers)**: **軽量レイヤ構造**
  - 階層: `routes / middleware / services / clients`
  - Edge は backend への薄いプロキシ層なのでフル Hexagonal は過剰。
  - 副作用 (Turso / Redis / Workers KV 直アクセス) は `services` 層に隔離する。
- **理由**: 学習価値と複雑度のバランスをレイヤ特性に合わせて調整。backend は変更頻度と差し替え要件が高い (LLM とストレージが複数) のでフル装備、edge は薄く保つ。
- **日付**: 2026-05-19

## DEC-015: TS/JS lint + format = Biome

- **選定**: Biome
- **却下**: ESLint + Prettier + 各種プラグイン群
- **理由**:
  - Rust 実装で高速 (ESLint 比で数十倍)
  - lint + format を 1 ツールに統合
  - 依存パッケージ数を大幅削減 (ESLint + Prettier + plugins の数十依存を Biome 1 つに集約)
  - サプライチェーンリスクの低減
  - 設定の単純化 (`biome.json` 一枚)
- **留意点**: 一部 ESLint 互換ルールは未対応。必要に応じて ESLint を併用する余地は残すが、デフォルトは Biome のみ。
- **日付**: 2026-05-19

## DEC-016: TS テストランナー = Vitest

- **選定**: Vitest
- **却下**: Jest
- **理由**:
  - ESM ネイティブ (Jest の ESM サポートは不安定)
  - Vite ベースで Next.js 開発と親和性が高い
  - 起動が高速、watch モードの精度が高い
  - React Testing Library とそのまま組み合わせ可能
- **適用範囲**: frontend / edge の両方で標準テストランナー
- **日付**: 2026-05-19

## DEC-017: 境界バリデーション = Zod (TS) / Pydantic v2 (Python)

- **選定**:
  - TypeScript: **Zod**
  - Python: **Pydantic v2** (FastAPI 標準のため実質決定済み)
- **適用範囲**:
  - API リクエスト / レスポンス
  - 環境変数
  - 外部入力 (CLI 引数、ユーザー入力、フォーム)
  - LLM 出力 (構造化 JSON の検証)
- **理由**:
  - 型システム (TS / mypy) は静的、Zod / Pydantic は実行時。両者を組み合わせて境界での安全性を担保する。
  - Zod は TS の事実上の標準。
  - Pydantic v2 は Rust コアで高速。
- **日付**: 2026-05-19

## DEC-018: 型共有 = OpenAPI スキーマ駆動

- **選定**: FastAPI が自動生成する OpenAPI スキーマを源泉とし、`openapi-typescript` で TS 型を生成。
- **フロー**:
  1. backend (FastAPI) が Pydantic モデルから OpenAPI スキーマを自動生成。
  2. `openapi-typescript` を実行して TS 型ファイルを生成。
  3. frontend / edge は生成された型をインポートして使用。
- **理由**:
  - backend を Single Source of Truth に固定。
  - API 仕様変更時の型同期を自動化。
  - 手動の二重定義による型ドリフトを排除。
- **未確定**: 型ファイルを CI で生成して PR に含めるか、ビルド時に毎回生成するか — Phase 3 (Edge API) で確定。
- **日付**: 2026-05-19

## DEC-019: エラーハンドリング = Result 型 (境界部分のみ)

- **選定**:
  - TypeScript: **neverthrow** (`Result<T, E>` 型)
  - Python: **returns** ライブラリ または同等の自前 `Result` 型
- **適用範囲 (境界部分のみ)**:
  - API エンドポイント (controller 層)
  - Use Case 層の戻り値
  - 外部呼び出しの結果 (LLM 呼び出し / 外部 API / 永続化操作)
- **適用外**:
  - domain 層の内部ロジック (例外で OK)
  - スクリプト / バッチ処理 (例外伝搬で OK)
- **理由**:
  - 例外より明示的なエラーハンドリングが可能。
  - 型システムで「エラーケースを忘れた」状態を静的に検出できる。
  - 全層強制はコストが大きいため、境界に限定する。
- **日付**: 2026-05-19

## DEC-020: 構造化ロギング = structlog (Python) / pino (Node)

- **選定**:
  - Python: **structlog**
  - Node (frontend / edge): **pino**
- **方針**:
  - すべてのログを構造化 JSON で出力する。
  - トレース ID をリクエスト全体で伝搬する。
  - ローカル開発時は人間可読フォーマット、本番は JSON 出力 (環境変数で切替)。
- **導入タイミング**: Phase 5 (マルチストレージ統合) で観測性が必要になるため、それまでに整備する。
- **日付**: 2026-05-19
