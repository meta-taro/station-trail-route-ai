# Project Status

現在のフェーズと作業状況を記録する。セッション終了時に AI エージェントが更新する。

## 現在のフェーズ

**Phase 0: 初期セットアップ** (進行中)

## 完了

- [x] LICENSE (MIT)
- [x] CLAUDE.md (AI エージェント規約)
- [x] .claude/project-status.md (本ファイル)
- [x] .claude/roadmap.md (フェーズ計画)
- [x] .claude/decisions.md (技術選定記録)
- [x] .claude/issues/001-initial-setup.md (最初の Issue)

## 次に行うこと

- [ ] README.md の作成 (アーキテクチャ概要・技術スタック・データ基盤・LLM 戦略)
- [ ] docs/architecture.md の作成 (詳細なアーキテクチャ図とデータフロー)
- [ ] .gitignore の追加

## 既知の未確定事項

- ベクトル検索 (pgvector / OpenSearch KNN) — `decisions.md` DEC-005
- Mistral ローカル実行環境 — `decisions.md` DEC-007
- OpenSearch ホスティング — `decisions.md` DEC-004
- Redis ホスティング — `decisions.md` DEC-003
- Python パッケージマネージャ — `CLAUDE.md` 該当セクション

## 注意点

- 公開リポジトリのため、コミット・コメント・ドキュメントに個人情報を含めない。
- フェーズが完了したら `.claude/roadmap.md` の該当チェックボックスを更新する。
- 技術判断を変更した場合は `.claude/decisions.md` に追記する (既存決定の改変は事前確認)。
