# AI Concierge Platform

> **English TL;DR**: A learning-focused implementation of a concierge-style recommendation system combining LLM and RAG. Built on a multi-storage architecture (Turso / Redis / OpenSearch / DuckDB) with a swappable LLM provider abstraction (Mistral / Llama / Claude / OpenAI). Backend follows Hexagonal Architecture with DDD tactical patterns. Currently in early documentation phase.

LLM と RAG を組み合わせたコンシェルジュ型推薦システムの **学習・検証目的** の実装。店舗・ルートなどのデータを元に、ユーザーの条件に応じた最適な提案を行う AI プラットフォームを想定する。

## ステータス

**Phase 0: 初期セットアップ** (ドキュメント整備中)。コード実装は未着手。フェーズ計画は [`.claude/roadmap.md`](.claude/roadmap.md) を参照。

## 概要

- LLM を「生成エンジン」として扱い、データを価値の中心に据える
- 単一 DB に依存しないマルチストレージ構成 (検索・トランザクション・分析を明確に分離)
- LLM プロバイダは抽象化レイヤで差し替え可能 (Mistral / Llama / Claude / OpenAI)
- バックエンドは Hexagonal Architecture (Ports & Adapters) + DDD タクティカルパターン で構築

## アーキテクチャ概要

```mermaid
flowchart LR
  User[ユーザー入力]
  Front[Frontend<br/>Next.js / Tailwind]
  Edge[Edge API<br/>Hono on CF Workers]
  Back[Backend<br/>FastAPI + LangChain / LangGraph]
  RAG[RAG<br/>検索・類似検索]
  LLM[LLM<br/>Mistral / Llama / Claude / OpenAI]

  User --> Front --> Edge --> Back --> RAG --> LLM
  LLM --> Back --> Edge --> Front --> User
```

詳細なレイヤ構成・依存方向・データフローは [`docs/architecture.md`](docs/architecture.md) を参照。

## 技術スタック

| レイヤ | 採用技術 |
| --- | --- |
| Frontend | Next.js / React / TypeScript / Tailwind CSS |
| Edge API | Hono on Cloudflare Workers |
| Backend | FastAPI (Python) / LangChain / LangGraph |
| LLM | Mistral (ローカル開発) / Llama (差し替え検証) / Claude / OpenAI (本番想定) |

## データ基盤 (マルチストレージ)

用途ごとにストレージを分離する。

| 用途 | 採用 | 役割 |
| --- | --- | --- |
| OLTP メイン DB | Turso (libSQL) | 軽量・高速なトランザクション処理、Cloudflare との親和性 |
| キャッシュ / レート制限 | Redis | レスポンスキャッシュ、レート制限、セッション・一時データ管理 |
| 全文・条件検索 | OpenSearch | 全文検索 (名称 / エリア / 特徴)、条件検索 (距離 / 標高差 / カテゴリ)、スコアリング |
| 分析 / バッチ処理 | DuckDB | ログ集計、CSV / Parquet 処理、分析クエリ |
| ベクトル検索 (RAG) | pgvector または OpenSearch KNN (Phase 2 で確定) | 類似検索、コンテキスト検索 |

技術選定の理由と判断記録は [`.claude/decisions.md`](.claude/decisions.md) を参照。

## 設計思想

- LLM は生成エンジンとして利用し、データを価値の中心に据える
- 単一 DB に依存せず、用途ごとにストレージを分離する
- 検索 (OpenSearch)・トランザクション (Turso)・分析 (DuckDB) を明確に分離する
- LLM は抽象化し、モデルの差し替えを可能にする
- バックエンドはドメインロジックをインフラから独立させ、Adapter を差し替え可能にする (Hexagonal)

## LLM 戦略

| プロバイダ | 用途 |
| --- | --- |
| Mistral | 開発・ローカル検証 (低コスト) |
| Llama | 差し替え検証 |
| Claude | 本番レベルの高精度生成 |
| OpenAI | 本番レベルの高精度生成 |

LangChain の `BaseChatModel` を抽象基盤とし、ストリーミング・tool calling・JSON モードの最小公倍数のみを使用してプロバイダ差を吸収する (詳細: [`.claude/decisions.md`](.claude/decisions.md) DEC-007)。

## プロジェクト構造 (計画)

実装は Phase 1 以降。現時点での予定:

```
station-trail-route-ai/
├── frontend/          Next.js (Phase 4 で追加)
├── edge/              Hono on Cloudflare Workers (Phase 3 で追加)
├── backend/           FastAPI + LangChain (Phase 2 で追加)
│   ├── domain/        Entity / Value Object / Aggregate
│   ├── application/   Use Case / Application Service
│   ├── ports/         インターフェース定義 (LLMProvider / 各種 Repository)
│   └── adapters/      入出力アダプタ (FastAPI / 各ストレージ / 各 LLM)
├── docs/              アーキテクチャ・設計資料
└── .claude/           AI エージェント作業管理 (ロードマップ・判断記録・Issue)
```

## ロードマップ要約

- **Phase 0** (進行中): 初期セットアップ・ドキュメント整備
- **Phase 1**: モノレポ基盤 (pnpm workspace / pre-commit / CI)
- **Phase 2**: RAG 最小パイプライン (FastAPI + LangChain + ベクトル DB)
- **Phase 3**: Edge API (Hono + Cloudflare Workers)
- **Phase 4**: Frontend (Next.js + Tailwind)
- **Phase 5**: マルチストレージ統合
- **Phase 6**: LLM 切替検証
- **Phase 7**: エージェント化 (LangGraph)
- **Phase 8**: 発展課題 (スクレイピング自動化 / ランキング最適化 / Cloudflare 最適化)

詳細は [`.claude/roadmap.md`](.claude/roadmap.md) を参照。

## セットアップ

実装着手前 (Phase 0) のためセットアップ手順は未整備。Phase 1 でモノレポ基盤と起動手順を追加する。

## ライセンス

[MIT](LICENSE)
