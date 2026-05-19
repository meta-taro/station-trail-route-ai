# AI Agent Rules

AI エージェント (Claude Code) によるこのリポジトリでの作業規約。

## プロジェクト概要

**AI Concierge Platform** — LLM と RAG を組み合わせたコンシェルジュ型推薦システムの学習・検証リポジトリ。

- 設計の主題: マルチストレージ構成と LLM 抽象化
- アーキテクチャ・技術選定の詳細は `README.md` と `docs/architecture.md` を参照
- フェーズ計画は `.claude/roadmap.md`、技術判断記録は `.claude/decisions.md` を参照

## Package Manager

- Node.js: **pnpm のみ**。npm / yarn を使用しない。`package-lock.json` / `yarn.lock` を生成しない。
- `package.json` には `"packageManager": "pnpm@<version>"` を明示し、corepack 経由でバージョン固定する。
- Python: **uv (Astral) のみ** (DEC-013)。pip 単体 / poetry / pdm / rye を使用しない。依存追加は `uv add`、実行は `uv run`、CI は `uv sync --frozen` を使う。

## Development Flow

- 実装に入る前に必ず計画を立てる。`.claude/roadmap.md` のフェーズに沿って進める。
- 1 フェーズ・1 Issue 単位で小さく実装する。フェーズをまたぐ大規模な変更を一度に行わない。
- 振る舞いが変わる変更には、対応するテストの追加または更新を必須とする。
- 既存テストを通すためにテストを削除・無効化しない。
- 関係のないファイルを変更しない。

## TDD

仕様変更は以下の順で進める:

1. 失敗するテストを追加する (RED)
2. 最小限の実装でテストを通す (GREEN)
3. リファクタリングする (REFACTOR)

新規ロジック・条件分岐・バリデーション・API レスポンス・エラーハンドリングには対応するテストを追加する。テスト追加が不要と判断する場合はその理由を明示する。

## コードスタイル

このリポジトリは公開学習リポジトリ。コードを読む人 (採用担当・他エンジニア・将来の自分) が短時間で意図と思考過程を理解できることを最優先する。実務リポジトリで一般的な「コメントは最小限が美徳」という原則とは方針が異なる点に注意する。

- **コメントを多用する**: WHY (なぜそうしたか) は必須。WHAT (何をしているか) も学習目的で価値があれば積極的に書く。
- 関数・モジュールには docstring / JSDoc を付け、用途・引数・戻り値・例外・最小限の使用例を記述する。
- 非自明なアルゴリズムや設計判断には、コード行コメントで意図を補足する。
- 識別子は短縮形を避け、意図が伝わる名前にする (例: `cnt` ではなく `record_count`、`u` ではなく `user`)。
- マジックナンバー・マジック文字列は名前付き定数に切り出す。
- 早期 return を活用し、深いネストを避ける (4 段まで)。
- 1 関数は 50 行、1 ファイルは 800 行を目安の上限とする。
- ライブラリや手法を初めて導入する箇所には、選定理由と公式ドキュメントへのリンクをコメントで残すと学習資料として価値が高い。
- 「自明だから書かない」を判断基準にしない。読み手のスキルレベルは多様なので、迷ったら書く。

## Required Checks

採用ツールは確定済み (DEC-013, DEC-015〜017)。実際のコマンドは各サブプロジェクト作成時にここへ確定値を追記する。

| サブプロジェクト | lint / format | typecheck | test | パッケージ管理 |
| --- | --- | --- | --- | --- |
| frontend (Next.js) | Biome | tsc --noEmit | Vitest + React Testing Library + Playwright | pnpm |
| edge (Hono) | Biome | tsc --noEmit | Vitest | pnpm |
| backend (FastAPI) | Ruff | mypy | pytest | uv |

想定コマンド (frontend / edge):

```bash
pnpm biome check
pnpm typecheck
pnpm test:run
```

想定コマンド (backend):

```bash
uv run ruff check .
uv run mypy .
uv run pytest
```

## Git Rules

- commit は AI が行う。フェーズ単位で小さくコミットする。
- push は人間が行う。AI は push しない。
- ブランチ運用は Git Flow に従う (DEC-012): `feature/* → develop → main`。`develop → main` は **必ず PR を経由** する。
- AI は `develop` または `feature/*` で commit する。`main` への直接 commit は禁止。
- `develop` への push は staging 環境、`main` への push (PR マージ起点) は本番環境への自動デプロイをトリガする想定。
- commit メッセージは Conventional Commits の prefix (`feat:` / `fix:` / `refactor:` / `docs:` / `test:` / `chore:` / `perf:` / `ci:`) を使用する。prefix は英語のままにする。
- commit メッセージの本文 (subject および body) は **日本語を優先** する。英語禁止ではないが、日本語で自然に書ける場合は日本語を選ぶ。例: `feat: ベクトル検索 API を追加`、`fix: OpenSearch スコアリングの境界条件を修正`、`docs: アーキテクチャ図を追加`。
- commit 前に差分を確認し、対応する単体テストの作成漏れがないかを確認する。
- テストを追加しない場合はその理由を commit メッセージかコードコメントに残す。
- 既存仕様を変更した場合は既存テストも併せて更新する。

## Documentation

- セットアップ手順が変わったら `README.md` を更新する。
- フェーズが完了したら `.claude/roadmap.md` の該当チェックボックスを更新する。
- 技術選定や設計判断が変わったら `.claude/decisions.md` に追記する (既存決定の改変は事前確認)。
- セッション終了時に `.claude/project-status.md` を更新する。
- テストが通っていないタスクを完了 (completed) とマークしない。

## Local Issue Management

作業単位のタスクは `.claude/issues/<番号>-<slug>.md` として管理する。各 Issue ファイルには以下を含める:

- 目的
- 作業内容
- 完了条件
- 確認コマンド
- 作業ログ・結果

Issue は作業前には指示書として、作業後には作業履歴として機能する。

## 技術選定の方針

- 安全側に倒した古い構成ではなく、実務・公開リポジトリで違和感のないモダンな構成を選ぶ。
- ただし実験的すぎる技術や破壊的変更が多すぎるものは避ける。
- ライブラリのバージョンは現行の実務水準であるかを精査する。
- 新規ライブラリ導入時はセキュリティ面 (依存パッケージ・外部送信・秘密情報・GitHub Actions・ライセンス) を確認する。

## 編集時の注意

- `LICENSE` および `.gitignore` の大規模変更は事前に相談する。
- `.claude/decisions.md` の既存決定事項は追記可、改変は要相談。
- secrets を含むファイルをコミットしない。環境変数は `.env.example` にスキーマだけ示し、実値は `.env` (gitignore) に隔離する。
