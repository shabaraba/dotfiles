# Claude Desktop のセッション

Claude Desktop で動いている時（`CLAUDE_CODE_HOST_SESSION_ID` が空でない時）にだけ適用する。

## wt session へ作業フォルダを移す

virtual-monorepo の wt session を作った・入った直後に、Desktop セッションの作業フォルダをその session dir へ移す。

- 対象: `/wt-sessions:start`（新規作成・追加モードとも）と `/wt-sessions:enter` が成功した時
- 移し方: `mcp__ccd_directory__change_directory` を session dir の絶対パスで呼ぶ。パスは skill の出力が示す session dir を使う。`$VIRTUAL_MONOREPO_ROOT` は Desktop の worktree を指すことがあり、その下に `workspace/active` は無いので組み立てに使わない。deferred なら先に ToolSearch で `select:mcp__ccd_directory__change_directory` を読み込む
- 作業フォルダが移るのはそのターンの終わり。同じターンの残りの操作は絶対パスで行う
- すでに session dir の中にいる場合は呼ばない
- 作業ディレクトリが Desktop の隔離 worktree（`<repo>/.claude/worktrees/` の下）の場合は呼ばない。アプリの hook が移動も、本体のチェックアウト（`workspace/active/` を含む）への Edit / Write も止める。代わりに、session dir を作業ディレクトリにした新しいセッションで続けることを、ユーザーへの質問として提案する
- それ以外で拒否された場合は、その旨を伝えて元の場所で作業を続ける
