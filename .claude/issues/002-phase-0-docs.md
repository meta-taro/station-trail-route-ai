# 002: Phase 0 ドキュメント整備

## 目的

公開リポジトリの入口から設計意図が伝わる状態にする。README とアーキテクチャドキュメントを整備し、リポジトリレベルの設定 (改行コード固定・除外ファイル) を追加して Phase 0 を完了させる。

## 作業内容

- [x] `.gitignore` を追加 (Node / Python の標準除外 + secrets)
- [x] `.gitattributes` を追加 (改行コードを LF に固定)
- [x] `README.md` を追加 (概要・アーキテクチャ概要図・技術スタック・データ基盤・LLM 戦略・ロードマップ要約・英語 TL;DR)
- [x] `docs/architecture.md` を追加 (Hexagonal 層図・データフロー sequence 図・ポート定義・テスト戦略)
- [x] `.claude/project-status.md` を Phase 0 完了・Phase 1 開始に更新
- [x] `.claude/roadmap.md` の Phase 0 項目にチェックを入れる

## 完了条件

- リポジトリ訪問者が `README.md` を3分以内に読み終えて、技術スタックとアーキテクチャ意図を把握できる。
- `docs/architecture.md` が DEC-011 のヘキサゴナル構成を図と文章で説明している。
- `.gitignore` と `.gitattributes` が機能している (改行警告が消える、対象ファイルが除外される)。
- `.claude/roadmap.md` の Phase 0 全項目にチェックが入っている。

## 確認コマンド

このフェーズではコードを追加しないため検証コマンドは git のみ:

```bash
git status        # 意図しない変更がないこと
git log --oneline # コミットが期待通り 4 本に分かれていること
```

## 作業ログ

- 2026-05-19: Issue 起票。
- 2026-05-19: 4 コミットに分割して完了。
  - `648dc2b chore: .gitignore と .gitattributes を追加 + Issue 002 を起票`
  - `7b8629e docs: README.md を追加`
  - `f68f40d docs: docs/architecture.md を追加`
  - 本コミット: Phase 0 完了反映 (project-status / roadmap / Issue 002 クローズ)
- Phase 0 を完了とし、Phase 1 (モノレポ基盤) に状態遷移。
