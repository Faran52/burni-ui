const DEPENDENCIES = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']
const TOKEN_KEY = /^\s*'([\w-]+)'\s*:/gm
const INSTALL = /(?:^|[;&|(\n])\s*(?:pnpm|npm|yarn|bun)\s+(?:add|i|install)\s+(?:\S+\s+)*?[^-\s]/

export const isGenerated = (text: string) => /\bGenerated\b/.test(text.split('\n', 1)[0] ?? '')

const dependencyKeys = (text: string) => {
  const parsed: unknown = JSON.parse(text)
  const keys = new Set<string>()
  if (typeof parsed !== 'object' || parsed === null) return keys
  for (const [section, value] of Object.entries(parsed))
    if (DEPENDENCIES.includes(section) && typeof value === 'object' && value !== null)
      for (const name of Object.keys(value)) keys.add(`${section} ${name}`)
  return keys
}

const tokenKeys = (text: string) => new Set(Array.from(text.matchAll(TOKEN_KEY), match => match[1] ?? ''))

const isSame = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every(key => b.has(key))

export const editApproval = (path: string, before: string, after: string) => {
  if (path.endsWith('/package.json')) {
    try {
      if (!isSame(dependencyKeys(before || '{}'), dependencyKeys(after))) return 'adds or removes a dependency'
    } catch {
      return null
    }
  }
  if (/\/packages\/tokens\/src\/[^/]+\.ts$/.test(path) && !isSame(tokenKeys(before), tokenKeys(after)))
    return 'adds or removes a token'
  return null
}

export const installApproval = (command: string) => (INSTALL.test(command) ? 'installs a dependency' : null)
