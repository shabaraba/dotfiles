import { expect, mock, test } from 'claude-code/testing'

const MENU = {
  plugin: 'session-id-menu',
  surface: 'desktop',
  component: 'ContextMenu',
  props: {},
} as const

test('each row copies its session id', async ($, on) => {
  mock.env(on, { CLAUDE_CODE_HOST_SESSION_ID: 'local_abc' })
  on('session.id', () => ({ value: 'transcript-123' }))
  const copied: string[] = []
  on('ui.copy', (_, e) => {
    copied.push(e.text)

    return { value: { isCopied: true } }
  })

  const ui = await $.ui.mount(MENU)
  await ui.press({ key: 'desktop-id' })
  await ui.press({ key: 'transcript-id' })

  expect(copied).toEqual(['local_abc', 'transcript-123'])
  await ui.unmount()
})

test('without a desktop id only the transcript row is shown', async ($, on) => {
  mock.env(on, {})
  on('session.id', () => ({ value: 'transcript-123' }))

  const ui = await $.ui.mount(MENU)

  expect(await ui.find({ key: 'desktop-id' })).toBeUndefined()
  expect(await ui.find({ key: 'transcript-id' })).toBeDefined()
  await ui.unmount()
})
