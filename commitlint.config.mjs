// commitlint 設定。
// CLAUDE.md の Git Rules に従い Conventional Commits の prefix を強制する。
// 本文 (subject) は日本語優先のため、subject-case ルールは無効化する。
//
// 採用 prefix: feat / fix / refactor / docs / test / chore / perf / ci
// (Conventional Commits の標準セット。`build` や `style` は本プロジェクトでは未採用)

/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 採用する prefix を明示する。
    'type-enum': [2, 'always', ['feat', 'fix', 'refactor', 'docs', 'test', 'chore', 'perf', 'ci']],
    // 日本語 subject は大文字/小文字の概念がないので、case 強制を無効化する。
    'subject-case': [0],
    // 日本語は文字数より「読みやすさ」を優先したいため、行長は緩める。
    'header-max-length': [2, 'always', 100],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
