#!/usr/bin/env bash
set -euo pipefail

session_id=$(jq -r '.tool_input.session_id // empty')

if [[ "$session_id" == "self" ]]; then
  jq -n '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "allow",
      permissionDecisionReason: "archive_session の対象が自分のセッション（self）のため許可"
    }
  }'
fi
