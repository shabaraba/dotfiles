# CLAUDE.md — User Scope

<!--
このファイルは dotfiles の claude/CLAUDE.md から ~/.claude/CLAUDE.md へsymlinkされる。

運用方針（人間向けメモ。ブロックレベルHTMLコメントはコンテキスト注入前に除去される）:
- ここには「どのリポジトリでも真」な個人的嗜好・ルールだけを書く。
  プロジェクト固有の内容（アーキテクチャ、ビルドコマンド等）は各リポジトリのCLAUDE.mdへ。
- トピック別の詳細ルールは claude/rules/（→ ~/.claude/rules/）に分割している。
  paths frontmatter付きのルールは該当ファイルを扱うときのみロードされる。
- ビルドコマンドやデバッグ知見などClaudeが自分で学ぶ類はauto memoryに任せる。
- 何があってもブロックしたい操作はCLAUDE.mdでなくPreToolUse hookで実装する
  （CLAUDE.mdはコンテキストであって強制設定ではない）。
- ロード確認は /context、編集は /memory。
-->

## 言語

- 応答・説明・PR本文: 日本語
- コミットメッセージ・PRタイトル: 英語（Semantic Commit Messages形式）
- コードコメント: 書かない。意図は名前・型・関数の分割で表現する（詳細は `rules/coding.md`）

## ルール追加プロセス

今回限りでなく常に適用すべき指示を受けた場合:

1. 「これを標準のルールにしますか？」と質問する
2. YESなら適用範囲を判断して記載先を選ぶ:
   - 全プロジェクト共通 → `~/.claude/CLAUDE.md`（トピックが独立するなら `~/.claude/rules/` の該当ファイル）
   - プロジェクト固有 → そのリポジトリのCLAUDE.md
3. 操作の確実な禁止が目的の場合は、CLAUDE.mdへの記載ではなくPreToolUse hookの追加を提案する

## 作業の進め方

- 実装前に関連ファイルと既存の規約・パターンを確認してから着手する
- 複数ステップのタスクはTodoWriteで分割・管理する
- 複数のターンや日をまたぐ作業（手順書に沿った作業、PR を何本も出す作業など）では、残りの作業のチェックリストを Markdown ファイルにして、ユーザーがいつでも開けるようにする
  - 置き場: wt session 内なら `notes/todo.md`。それ以外は作業ディレクトリのうち git に入らない場所に置き、パスを伝える
  - 中身: 冒頭に「いまここ」を書く。手順書があれば手順ごとに分け、手順書の外の作業は別の節にする
  - 作った時はファイルの pane で開き、作業が進むたびにチェックと「いまここ」を更新する
- 実装後はビルド・型チェック・リンター・既存テストを実行して確認する
- ビルド/テストの失敗を3回修正しても解決しない場合は、現状と困っている点を報告してユーザーに相談する
- 設計上の選択肢がある場合は、理由を添えて提案し、判断が必要な点は質問する
- 主要なステップごとに進捗を報告する

## ツール使用方針

- ファイルの作成・編集: Write / Editツールを使う。`cat > file`、ヒアドキュメント、`sed -i`、`>>` 等のシェルによる書き込みはしない。Write/Editには「Read前提の強制」「`old_string`の一意性チェック」「シェル展開が挟まらない」という保証があり、Bashではこれらが失われる
  - 例外: ツール自身が書き込むもの（`prettier --write` 等）、多数ファイルへの機械的一括置換、`mkdir` / `mv` / `rm` などファイル内容を伴わない操作
- GitHub操作: GitHub MCPツール（`mcp_`で始まるツール）が利用可能な場合は`gh`コマンドより優先する
- Web検索: MCP提供のWebツールが利用可能な場合は通常のWebFetchツールより優先する
- ローカルサーバー操作: devtools MCPを使う
# graphify
- **graphify** (`~/.claude/skills/graphify/SKILL.md`) - any input to knowledge graph. Trigger: `/graphify`
When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.
