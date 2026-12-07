import { expect, test } from 'claude-code/testing'

import { isWrite, merge, refsFromArgs } from './refs'

test('gh writes and github MCP writes count as handling', async () => {
  expect(isWrite('Bash', { command: 'gh pr create --fill' })).toBe(true)
  expect(isWrite('Bash', { command: 'gh pr view 3 -R o/r' })).toBe(false)
  expect(isWrite('Bash', { command: 'gh api repos/o/r/issues/1/comments -X POST -f body=x' })).toBe(true)
  expect(isWrite('mcp__github__add_issue_comment', {})).toBe(true)
  expect(isWrite('mcp__github-ro__pull_request_read', {})).toBe(false)
  expect(isWrite('mcp__github-ro__list_issues', {})).toBe(false)
})

test('refs come from URLs, MCP arguments and gh flags', async () => {
  expect(refsFromArgs('mcp__github__pull_request_read', { owner: 'o', repo: 'r', pullNumber: 7 })).toEqual([
    { repo: 'o/r', number: 7, kind: 'pull' },
  ])
  expect(refsFromArgs('Bash', { command: 'gh issue comment 12 --repo o/r -b hi' })).toEqual([
    { repo: 'o/r', number: 12, kind: 'issues' },
  ])
  expect(refsFromArgs('Bash', { command: 'gh pr view https://github.com/o/r/pull/9' })).toEqual([
    { repo: 'o/r', number: 9, kind: 'pull' },
  ])
})

test('a handled ref stays handled and is not duplicated', async () => {
  const one = { repo: 'o/r', number: 1, kind: 'issues' } as const
  const handled = merge([], [one], true)
  expect(merge(handled, [one], false)).toEqual([{ ...one, isHandled: true }])
  expect(merge(merge([], [one], false), [one], true)).toEqual([{ ...one, isHandled: true }])
})
