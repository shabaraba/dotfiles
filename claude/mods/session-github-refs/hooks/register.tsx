import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { GithubRef } from '../types'
import { openInBrowserPane } from './browser-pane'
import { findRefs, isGithubTool, isWrite, merge, refsFromArgs, urlOf } from './refs'
import { fetchTitle, untitled, withTitle } from './titles'

const PANE = 'github-refs'
const TITLE = 'PR / issue'
const refs = atom({ plugin: 'session-github-refs', key: 'refs' } as const, [], { shape: 'refs-1' })

const resultText = (ran: unknown) => JSON.stringify(ran ?? '').slice(0, 200_000)

async function fillTitles($: EngineInterface) {
  for (const ref of untitled(await read($, refs))) {
    const title = await fetchTitle($, ref)
    if (title !== undefined) await update($, refs, list => withTitle(list, ref, title))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'github-refs', description: 'このセッションの PR / issue の一覧を開く' })
    void $.ui.open({ id: PANE, title: TITLE, placement: 'widget' })
    void fillTitles($)

    return next(e)
  })

  on('command.run', { command: 'github-refs' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE, placement: 'widget' })

    return { text: 'PR / issue の一覧を開きました。' }
  })

  on('prompt.submit', async ($, e, next) => {
    const found = findRefs(e.text)
    if (found.length > 0) {
      await update($, refs, list => merge(list, found, false))
      void fillTitles($)
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if ('deny' in ran && ran.deny !== undefined) return ran
    const args = e as unknown as Record<string, unknown>
    const fromArgs = refsFromArgs(e.tool, args)
    const fromResult = isGithubTool(e.tool, args) ? findRefs(resultText(ran.result)) : []
    if (isWrite(e.tool, args)) {
      const handled = fromArgs.length > 0 ? fromArgs : fromResult.slice(0, 1)
      await update($, refs, list => merge(merge(list, handled, true), fromResult, false))
    } else if (fromArgs.length + fromResult.length > 0) {
      await update($, refs, list => merge(list, [...fromArgs, ...fromResult], false))
    }
    if (fromArgs.length + fromResult.length > 0) void fillTitles($)

    return ran
  })

  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    const href = e.props.link?.href
    if (e.surface !== 'desktop' || href === undefined || !/^https?:\/\//.test(href)) return next(e)
    const { Button } = $.ui.resolve(e)

    return (
      <Button key="open-in-browser-pane" onPress={() => openInBrowserPane($, href)}>
        内蔵ブラウザで開く
      </Button>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Link, Text } = $.ui.resolve(e)
    const isDesktop = e.surface === 'desktop'
    const list = [...(await read($, refs))].reverse()
    const handled = list.filter(ref => ref.isHandled)
    const referenced = list.filter(ref => !ref.isHandled)
    if (e.props.placement === 'widget') {
      const latest = handled[0]

      return (
        <Box flexDirection="column">
          <Text bold>
            対応 {handled.length} ・ 参照 {referenced.length}
          </Text>
          {latest !== undefined && (
            <Text dimColor>
              {latest.repo}#{latest.number} {latest.title ?? ''}
            </Text>
          )}
        </Box>
      )
    }
    const section = (title: string, items: GithubRef[]) => (
      <Box flexDirection="column" marginBottom={1}>
        <Text bold>
          {title} ({items.length})
        </Text>
        {items.length === 0 && <Text dimColor>なし</Text>}
        {items.map(ref => {
          const url = urlOf(ref)
          const label = `${ref.kind === 'pull' ? 'PR' : 'Issue'} ${ref.repo}#${ref.number}`
          const head = isDesktop ? (
            <Box flexDirection="row" gap={1}>
              <Button key={url} plain onPress={() => openInBrowserPane($, url)}>
                {label}
              </Button>
              <Link href={url} label="↗" />
            </Box>
          ) : (
            <Link href={url}>{label}</Link>
          )

          return (
            <Box flexDirection="column">
              {head}
              {ref.title !== undefined && <Text dimColor>{ref.title}</Text>}
            </Box>
          )
        })}
      </Box>
    )

    return (
      <Box flexDirection="column">
        {section('対応した', handled)}
        {section('参照のみ', referenced)}
      </Box>
    )
  })
}
