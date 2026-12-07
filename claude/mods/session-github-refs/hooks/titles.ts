import type { EngineInterface } from 'claude-code'

import type { GithubRef } from '../types'

const keyOf = (ref: Pick<GithubRef, 'repo' | 'number'>) => `${ref.repo}#${ref.number}`
const tried = new Set<string>()

export const untitled = (list: readonly GithubRef[]) =>
  list.filter(ref => ref.title === undefined && !tried.has(keyOf(ref)))

export async function fetchTitle($: EngineInterface, ref: GithubRef) {
  tried.add(keyOf(ref))
  try {
    const { exitCode, stdout } = await $.process.run([
      'gh',
      'api',
      `repos/${ref.repo}/issues/${ref.number}`,
      '--jq',
      '.title',
    ])
    const title = stdout.trim()

    return exitCode === 0 && title !== '' ? title : undefined
  } catch {
    return undefined
  }
}

export const withTitle = (list: readonly GithubRef[], ref: GithubRef, title: string) =>
  list.map(one => (keyOf(one) === keyOf(ref) ? { ...one, title } : one))
