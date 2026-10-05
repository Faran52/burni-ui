export type QueuePage = { name: string; items: string[] }

declare module 'claude-code' {
  interface PluginState {
    kit: { stale: string[]; queue: QueuePage[] | null }
  }
}
