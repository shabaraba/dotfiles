import type { GithubRef } from '../types'

export type Found = Omit<GithubRef, 'isHandled'>

const URL_PATTERN = /https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/(pull|issues)\/(\d+)/g
const GH_WRITE =
  /\bgh\s+(pr|issue)\s+(create|comment|edit|review|merge|close|reopen|ready|develop|transfer|lock|unlock|pin|unpin)\b/
const GH_API_WRITE = /\bgh\s+api\b.*(-X|--method)\s*(POST|PATCH|PUT|DELETE)\b/i
const GH_NUMBERED = /\bgh\s+(pr|issue)\s+\w+\s+(\d+)\b/
const GH_REPO_FLAG = /(?:-R|--repo)[\s=]+([\w.-]+\/[\w.-]+)/
const MCP_GITHUB = /^mcp__[^_]*github[^_]*__/i
const MCP_READ = /__(get_|list_|search_)|_read$/

export const findRefs = (text: string): Found[] =>
  [...text.matchAll(URL_PATTERN)].map(([, repo = '', kind, number]) => ({
    repo,
    kind: kind as Found['kind'],
    number: Number(number),
  }))

export const isGithubTool = (tool: string, args: Record<string, unknown>) =>
  MCP_GITHUB.test(tool) || (tool === 'Bash' && /\bgh\s/.test(String(args.command ?? '')))

export const isWrite = (tool: string, args: Record<string, unknown>) => {
  if (tool === 'Bash') {
    const command = String(args.command ?? '')

    return GH_WRITE.test(command) || GH_API_WRITE.test(command)
  }

  return MCP_GITHUB.test(tool) && !MCP_READ.test(tool)
}

export const refsFromArgs = (tool: string, args: Record<string, unknown>): Found[] => {
  const found = findRefs(JSON.stringify(args))
  const number = args.pullNumber ?? args.pull_number ?? args.issue_number ?? args.issueNumber
  if (typeof args.owner === 'string' && typeof args.repo === 'string' && typeof number === 'number') {
    found.push({ repo: `${args.owner}/${args.repo}`, number, kind: /pull/i.test(tool) ? 'pull' : 'issues' })
  }
  const command = tool === 'Bash' ? String(args.command ?? '') : ''
  const numbered = GH_NUMBERED.exec(command)
  const repoFlag = GH_REPO_FLAG.exec(command)
  const repo = repoFlag?.[1]
  if (numbered !== null && repo !== undefined) {
    found.push({ repo, number: Number(numbered[2]), kind: numbered[1] === 'pr' ? 'pull' : 'issues' })
  }

  return found
}

export const merge = (list: readonly GithubRef[], found: readonly Found[], isHandled: boolean) => {
  const next = [...list]
  for (const ref of found) {
    const at = next.findIndex(one => one.repo === ref.repo && one.number === ref.number)
    const old = next[at]
    if (old === undefined) {
      next.push({ ...ref, isHandled })
      continue
    }
    next[at] = { ...old, kind: old.kind === 'pull' ? 'pull' : ref.kind, isHandled: old.isHandled || isHandled }
  }

  return next
}

export const urlOf = (ref: Found) => `https://github.com/${ref.repo}/${ref.kind}/${ref.number}`
