export type WrappedData = {
  platform: string
  platformEmoji: string
  username: string
  displayName?: string
  colorPalette: {
    primary: string
    secondary: string
    accent: string
  }
  slides: WrappedSlide[]
  generatedAt: string
}

export type WrappedSlide = {
  type: 'hero' | 'big-stat' | 'top-list' | 'personality' | 'summary'
  title: string
  subtitle?: string
  value?: string
  items?: { label: string; value: string; emoji?: string }[]
  description?: string
  emoji?: string
  highlight?: string
}

export type AgentEvent =
  | { type: 'thinking'; message: string }
  | { type: 'searching'; query: string }
  | { type: 'fetching'; url: string }
  | { type: 'found'; summary: string }
  | { type: 'done'; data: WrappedData }
  | { type: 'error'; message: string }

export type AnthropicContentBlock = {
  type: string
  text?: string
  id?: string
  name?: string
  input?: Record<string, unknown>
  tool_use_id?: string
  content?: string | AnthropicContentBlock[]
}

export type AnthropicMessage = {
  role: 'user' | 'assistant'
  content: AnthropicContentBlock[] | string
}
