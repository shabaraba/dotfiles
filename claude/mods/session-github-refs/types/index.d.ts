export type GithubRef = {
  repo: string
  number: number
  kind: 'pull' | 'issues'
  isHandled: boolean
  title?: string
}

declare module 'claude-code' {
  interface PluginState {
    'session-github-refs': { refs: Shaped<GithubRef[]> }
  }
}
