import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'session-github-refs',
  component: 'Pane',
  requestId: 'github-refs',
  props: {
    title: 'PR / issue',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('handled and referenced refs are listed apart', async ($, on) => {
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('tool.call', (_, e) =>
    e.tool === 'Bash' && String(e.command).startsWith('gh pr create')
      ? { result: { stdout: 'https://github.com/o/r/pull/5\n' } }
      : { result: { stdout: 'see https://github.com/o/r/issues/2' } },
  )

  await $.prompt.submit({
    text: 'look at https://github.com/o/r/issues/1',
    wait: true,
    origin: { kind: 'composer' },
  })
  await $.tool.call({ tool: 'Bash', command: 'gh pr create --fill' })
  await $.tool.call({ tool: 'Bash', command: 'gh issue view 2 -R o/r' })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /対応した/ }))?.text).toBe('対応した (1)')
    expect((await ui.find({ type: 'Text', text: /参照のみ/ }))?.text).toBe('参照のみ (2)')
    const type = surface === 'desktop' ? 'Button' : 'Link'
    expect(await ui.find({ type, text: /PR o\/r#5/ })).toBeDefined()
    await ui.unmount()
  }

  const widget = await $.ui.mount({
    ...PANE,
    surface: 'desktop',
    props: { ...PANE.props, placement: 'widget' },
  })
  expect((await widget.find({ type: 'Text', text: /対応/ }))?.text).toBe('対応 1 ・ 参照 2')
  expect(await widget.find({ type: 'Link' })).toBeUndefined()
  await widget.unmount()
})
