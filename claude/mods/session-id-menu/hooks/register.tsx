import type { Register } from 'claude-code'

export const register: Register = on => {
  on('ui.render', { component: 'ContextMenu' }, async ($, e) => {
    const desktopId = await $.env.get('CLAUDE_CODE_HOST_SESSION_ID')
    const transcriptId = await $.session.id()
    const { Box, Button, Text } = $.ui.resolve(e)

    const copy = async (text: string, label: string) => {
      const result = await $.ui.copy({ text, surface: e.surface })
      $.ui.toast(result.isCopied ? `${label} をコピーしました` : `${label} をコピーできませんでした`)
    }

    return (
      <Box flexDirection="column">
        {desktopId !== undefined && (
          <Button key="desktop-id" onPress={() => copy(desktopId, 'Desktop セッション ID')}>
            Desktop セッション ID をコピー <Text dimColor>{desktopId}</Text>
          </Button>
        )}
        <Button key="transcript-id" onPress={() => copy(transcriptId, 'セッション ID')}>
          セッション ID をコピー <Text dimColor>{transcriptId}</Text>
        </Button>
      </Box>
    )
  })
}
