# Architecture

このドキュメントは AI Concierge Platform のアーキテクチャを詳細に説明する。プロジェクト全体の概要は [README](../README.md)、各技術選定の判断記録は [`.claude/decisions.md`](../.claude/decisions.md) を参照。

## 全体像

```mermaid
flowchart LR
  subgraph Client[クライアント]
    User[ユーザー]
    Front[Next.js Frontend]
  end

  subgraph CloudflareEdge[Cloudflare Edge]
    Edge[Hono Edge API]
    KV[(Workers KV / Cache)]
  end

  subgraph BackendSvc[Backend Service]
    API[FastAPI Inbound Adapter]
    UseCase[Application / Use Case]
    Domain[Domain]
    Ports{Ports}
  end

  subgraph DataLayer[Data Layer]
    Turso[(Turso / libSQL<br/>OLTP)]
    Redis[(Redis<br/>Cache)]
    OS[(OpenSearch<br/>Search + KNN)]
    Duck[(DuckDB<br/>Analytics)]
  end

  subgraph LLMLayer[LLM Provider]
    Mistral[Mistral]
    Llama[Llama]
    Claude[Claude]
    OpenAI[OpenAI]
  end

  User --> Front --> Edge --> API
  Edge -.- KV
  API --> UseCase --> Domain
  UseCase --> Ports
  Ports --> Turso
  Ports --> Redis
  Ports --> OS
  Ports --> Duck
  Ports --> Mistral
  Ports --> Llama
  Ports --> Claude
  Ports --> OpenAI
```

## レイヤ構成 (Hexagonal + DDD タクティカル)

バックエンドは Ports & Adapters 構造を採用し、ドメインロジックをインフラから独立させる。

```mermaid
flowchart TB
  subgraph Outer[Adapters 層 - 外側]
    Inbound[Inbound Adapter<br/>FastAPI Router]
    OutboundDB[Outbound Adapter<br/>Turso / Redis / OpenSearch / DuckDB]
    OutboundLLM[Outbound Adapter<br/>Mistral / Llama / Claude / OpenAI]
  end

  subgraph Middle[Application 層]
    UseCase[Use Case / Application Service]
  end

  subgraph Inner[Domain 層 - 内側、外部依存無し]
    Entity[Entity / Value Object / Aggregate]
    DomainSvc[Domain Service]
  end

  Ports{Ports / インターフェース}

  Inbound --> UseCase
  UseCase --> Ports
  UseCase --> Entity
  UseCase --> DomainSvc
  OutboundDB -.実装.-> Ports
  OutboundLLM -.実装.-> Ports
```

### 依存方向のルール

- `domain` 層は外部に依存しない (Python の標準ライブラリと型ヒントのみ使用)。
- `application` 層は `domain` と `ports` のみに依存する。
- `adapters` 層は `ports` を実装し、内側のレイヤを参照する。
- 依存は **外側 → 内側のみ**。逆方向の依存は禁止 (依存性逆転の原則 / DIP)。

これにより、ストレージや LLM プロバイダを差し替えても `domain` / `application` は変更不要となる。テスト時もポートを fake / stub に置き換えるだけで、インフラ非依存の単体テストが書ける。

## データフロー (リクエスト処理例)

ユーザーが「東京駅周辺で、駅から徒歩 5 分以内の、雰囲気が静かなカフェ」を問い合わせた場合の処理。

```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend (Next.js)
  participant E as Edge (Hono)
  participant A as Backend API
  participant UC as Use Case
  participant SP as SearchPort
  participant VP as VectorPort
  participant LP as LLMProvider Port
  participant OS as OpenSearch
  participant L as LLM (Mistral 等)

  U->>F: クエリ入力
  F->>E: HTTP POST /recommend
  E->>E: レート制限・認証中継
  E->>A: バックエンドへ転送
  A->>UC: RecommendUseCase 起動
  UC->>SP: 条件検索 (距離・カテゴリ)
  SP->>OS: フィルタクエリ
  OS-->>SP: 候補集合
  UC->>VP: 意味的類似検索 (雰囲気)
  VP->>OS: KNN クエリ
  OS-->>VP: 類似度上位 N 件
  UC->>UC: スコア統合・ランキング
  UC->>LP: 推薦理由文を生成
  LP->>L: プロンプト送信
  L-->>LP: 生成結果
  LP-->>UC: 文章
  UC-->>A: 推薦結果
  A-->>E: JSON レスポンス
  E-->>F: 中継
  F-->>U: 表示
```

## ポート定義 (予定)

Phase 2 以降で実装するポートの予定リスト。

| ポート | 役割 | 想定 Adapter |
| --- | --- | --- |
| `LLMProvider` | LLM 呼び出し | Mistral / Llama / Claude / OpenAI |
| `StoreRepository` | 店舗エンティティの永続化 | Turso (libSQL) |
| `RouteRepository` | ルートエンティティの永続化 | Turso (libSQL) |
| `SearchPort` | 全文・条件検索 | OpenSearch |
| `VectorPort` | ベクトル類似検索 | OpenSearch KNN または pgvector |
| `CachePort` | キャッシュ・レート制限・セッション | Redis |
| `AnalyticsPort` | ログ集計・バッチ分析 | DuckDB |

## LLM 抽象化方針

- LangChain の `BaseChatModel` を基盤として `LLMProvider` ポートを定義する。
- 抽象化レイヤでは「ストリーミング・tool calling・JSON モード」の **最小公倍数のみ** を使用し、プロバイダ間の機能差を吸収する。
- プロバイダ固有の機能 (例: Claude の Computer Use) を使う場合は、特定ユースケース専用の別ポートを切る (汎用 `LLMProvider` には漏らさない)。
- モデル選択は環境変数 / 設定ファイルで切り替え可能にする。クエリ単位の動的ルーティング (簡単な質問 → Mistral / 複雑な推薦 → Claude) は Phase 6 で評価する。

## マルチストレージの役割分担

各ストレージは責務を明確に分離する。重複・越境を避ける。

- **Turso (libSQL)**: 真実の源 (Source of Truth)。書き込みは全てここを起点とする。
- **Redis**: 揮発前提の補助層。Turso の内容を再生成可能なキャッシュ・短期データ・レート制限のみ保持する。
- **OpenSearch**: 読み取り専用の検索インデックス。Turso からの定期同期 (バッチ または イベント駆動) で構築する。
- **DuckDB**: 分析専用。本番リクエストパスには出さない。CSV / Parquet / ログを集計するバッチ処理で使用する。

## テスト戦略

| 対象 | 種別 | ツール (想定) |
| --- | --- | --- |
| `domain` | 単体テスト (高速、モック不要) | pytest |
| `application` | 単体テスト (ポートを fake で差し替え) | pytest |
| `adapters/outbound` | 結合テスト (実依存に近い) | pytest + Testcontainers |
| `adapters/inbound` | API 結合テスト | pytest + FastAPI TestClient |
| `frontend` | コンポーネント単体テスト | Vitest + React Testing Library |
| `frontend` | E2E テスト | Playwright |
| `edge` | 単体テスト | Vitest |

詳細な検証コマンドは各フェーズで [`CLAUDE.md`](../CLAUDE.md) の `Required Checks` セクションに追記する。

## 未確定事項

| 項目 | 確定予定フェーズ | 参照 |
| --- | --- | --- |
| ベクトル検索の最終選定 (pgvector / OpenSearch KNN) | Phase 2 | DEC-005 |
| Mistral ローカル実行環境 (Ollama / vLLM / llama.cpp) | Phase 2 | DEC-007 |
| OpenSearch ホスティング | Phase 5 | DEC-004 |
| Redis ホスティング (Upstash REST など) | Phase 3 | DEC-003 |
| Python パッケージマネージャ | Phase 1 | CLAUDE.md |
| frontend / edge へのヘキサゴナル原則適用範囲 | Phase 1 | DEC-011 |
