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
- Python: パッケージマネージャは未確定。決定時に本セクションを更新する。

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

## Required Checks

各サブプロジェクトの検証コマンドは作成時にここへ追記する。現時点ではコードが存在しないため未定義。

想定 (Next.js / TypeScript):

```bash
pnpm lint
pnpm typecheck
pnpm test:run
```

想定 (FastAPI / Python):

```bash
ruff check .
mypy .
pytest
```

## Git Rules

- commit は AI が行う。フェーズ単位で小さくコミットする。
- push は人間が行う。AI は push しない。
- commit メッセージは Conventional Commits (`feat` / `fix` / `refactor` / `docs` / `test` / `chore` / `perf` / `ci`) を使用する。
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
