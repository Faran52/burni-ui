import { atom, read, update } from 'claude-code'
import type { EngineInterface as Engine, Register } from 'claude-code'

import type { QueuePage } from '../types'
import { editApproval, installApproval, isGenerated } from './rules'

const stale = atom({ plugin: 'kit', key: 'stale' } as const, [])
const queue = atom({ plugin: 'kit', key: 'queue' } as const, null)

const PANE = 'queue'
const DECISION = 'is the user\'s call (CLAUDE.md, "Raise surface decisions")'
const BUILDS = [
  ['design-react', 'packages/ui-react/src', 'packages/ui-react/dist/index.js'],
  ['design', 'packages/ui/src', 'packages/ui/dist/styles.css'],
] as const
const PAGES = [
  ['Bugs', '3e412afa-273e-8143-bf99-d09eb5f93ab6'],
  ['Cleanup', '3e412afa-273e-81e6-8ced-ca9f05b281c9'],
  ['Optimizations', '3e412afa-273e-814c-b4a4-fc4088975c1a'],
  ['Features', '3e412afa-273e-8105-b565-cf7114a4c871'],
  ['Decisions', '3e412afa-273e-81cd-8b10-f646fc190d66'],
  ['For the full review', '3e412afa-273e-81b6-b259-e0b478f4c72b'],
] as const

const readText = async ($: Engine, path: string) => {
  try {
    return await $.fs.read(path)
  } catch {
    return null
  }
}

const findStale = async ($: Engine) => {
  const cwd = await $.session.root()
  const names: string[] = []
  for (const [name, src, dist] of BUILDS) {
    const newer = await $.process.run(['find', src, '-type', 'f', '-newer', dist, '-print', '-quit'], { cwd })
    if (newer.exitCode !== 0 || newer.stdout.trim() !== '') names.push(name)
  }
  return names
}

export const openItems = (page: string) =>
  Array.from(page.matchAll(/^- \[ \] (.*)$/gm), ([, line = '']) => {
    const flat = line.replace(/\*\*\*\*/g, '').replace(/`/g, '')
    return (/^\*\*(.+?)\*\*/.exec(flat)?.[1] ?? flat).trim()
  })

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'queue', description: 'Show the open items of the LintelJS UI queue on Notion' })
    const names = await findStale($)
    await update($, stale, () => names)
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      const names = await findStale($)
      await update($, stale, () => names)
    }
    return next(e)
  })

  on('tool.call', { tool: 'Edit' }, async ($, e, next) => {
    const before = await readText($, e.file_path)
    if (before !== null && isGenerated(before))
      return { deny: `${$.plugin.name}: ${e.file_path} is generated (line 1 says so). Edit its source.` }
    return next(e)
  })

  on('tool.call', { tool: 'Write' }, async ($, e, next) => {
    const before = await readText($, e.file_path)
    if (before !== null && isGenerated(before))
      return { deny: `${$.plugin.name}: ${e.file_path} is generated (line 1 says so). Edit its source.` }
    return next(e)
  })

  on('classic.PreToolUse', async ($, e, next) => {
    let reason: string | null = null
    if (e.tool === 'Bash') reason = installApproval(e.command)
    if (e.tool === 'Edit') {
      const before = (await readText($, e.file_path)) ?? ''
      const after = e.replace_all === true ? before.split(e.old_string).join(e.new_string) : before.replace(e.old_string, () => e.new_string)
      reason = editApproval(e.file_path, before, after)
    }
    if (e.tool === 'Write') reason = editApproval(e.file_path, (await readText($, e.file_path)) ?? '', e.content)
    return reason === null ? next(e) : { ask: `${$.plugin.name}: this ${reason}, which ${DECISION}.` }
  })

  on('command.run', { command: 'queue' }, async $ => {
    await $.ui.open({ id: PANE, title: 'LintelJS UI queue' })
    const pages: QueuePage[] = []
    for (const [name, id] of PAGES) {
      const fetched = await $.tool.call({ tool: 'mcp__plugin_Notion_notion__notion-fetch', id })
      if (fetched.deny !== undefined) return { text: `Queue: reading ${name} was refused: ${fetched.deny}` }
      const text = typeof fetched.result === 'string' ? fetched.result : JSON.stringify(fetched.result ?? fetched.text ?? '')
      pages.push({ name, items: openItems(text.replace(/\\n/g, '\n')) })
    }
    await update($, queue, () => pages)
    return { text: `Queue: ${pages.map(page => `${page.name} ${page.items.length}`).join(', ')} open.` }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const pages = await read($, queue)
    if (pages === null) return <Text dimColor>Reading Notion...</Text>
    return (
      <Box flexDirection="column">
        {pages.map(page => (
          <Box flexDirection="column" key={page.name}>
            <Text bold>{`${page.name} (${page.items.length})`}</Text>
            {page.items.map(item => (
              <Text wrap="truncate" key={item}>{`  ${item}`}</Text>
            ))}
          </Box>
        ))}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const names = await read($, stale)
    if (e.props.hasSurvey || names.length === 0) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        {await next(e)}
        <Text color="yellow">{`Storybook reads a stale dist: build ${names.map(name => `@linteljs/${name}`).join(' and ')}`}</Text>
      </Box>
    )
  })
}
