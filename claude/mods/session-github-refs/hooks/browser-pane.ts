import type { EngineInterface } from 'claude-code'

const BROWSER_SERVER = 'Claude_Browser'
const VIEW_SERVER = 'ccd_view'

export async function openInBrowserPane($: EngineInterface, url: string) {
  try {
    const opened = await $.mcp.call(BROWSER_SERVER, 'preview_start', { url })
    if (opened.isError) {
      $.ui.toast('内蔵ブラウザで開けませんでした')

      return
    }
    await $.mcp.call(VIEW_SERVER, 'show_pane', { pane: 'preview' })
  } catch {
    $.ui.toast('内蔵ブラウザで開けませんでした')
  }
}
