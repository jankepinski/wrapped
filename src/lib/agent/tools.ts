import { WrappedData, AnthropicContentBlock } from '../types'

export const TOOLS = [
  {
    type: 'web_search_20260318',
    name: 'web_search',
    max_uses: 8,
  },
  {
    name: 'fetch_url',
    description:
      'Make an HTTP GET request to a public API endpoint to gather user profile data and statistics.',
    input_schema: {
      type: 'object' as const,
      properties: {
        url: {
          type: 'string',
          description: 'The HTTPS URL to fetch (must be a public API endpoint)',
        },
        headers: {
          type: 'object',
          description: 'Optional HTTP headers (e.g. Accept: application/json)',
          additionalProperties: { type: 'string' },
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'generate_wrapped',
    description:
      'Generate the final Wrapped presentation. Call this when you have gathered enough data to create an engaging Wrapped experience with at least 5 slides.',
    input_schema: {
      type: 'object' as const,
      properties: {
        platform: { type: 'string', description: "Platform name (e.g. 'GitHub', 'Chess.com')" },
        platformEmoji: { type: 'string', description: "Single emoji representing the platform (e.g. '🐙', '♟️')" },
        username: { type: 'string', description: 'The actual username on the platform' },
        displayName: { type: 'string', description: 'Display name if different from username' },
        colorPalette: {
          type: 'object',
          properties: {
            primary: { type: 'string', description: 'Primary hex color (e.g. #7c3aed)' },
            secondary: { type: 'string', description: 'Secondary hex color' },
            accent: { type: 'string', description: 'Accent hex color' },
          },
          required: ['primary', 'secondary', 'accent'],
        },
        slides: {
          type: 'array',
          minItems: 5,
          items: {
            type: 'object',
            properties: {
              type: {
                type: 'string',
                enum: ['hero', 'big-stat', 'top-list', 'personality', 'summary'],
              },
              title: { type: 'string' },
              subtitle: { type: 'string' },
              value: { type: 'string', description: 'For big-stat: the large number/value to display' },
              items: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    value: { type: 'string' },
                    emoji: { type: 'string' },
                  },
                  required: ['label', 'value'],
                },
              },
              description: { type: 'string', description: 'Longer text for personality/summary slides' },
              emoji: { type: 'string', description: 'Decorative emoji for the slide' },
              highlight: { type: 'string', description: 'Key phrase to highlight in bold' },
            },
            required: ['type', 'title'],
          },
        },
      },
      required: ['platform', 'platformEmoji', 'username', 'colorPalette', 'slides'],
    },
  },
]

const PRIVATE_IP_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^192\.168\./,
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[01])\./,
  /^::1$/,
  /^0\./,
]

export async function executeFetchUrl(
  url: string,
  headers: Record<string, string> = {}
): Promise<string> {
  const response = await fetch('/api/fetch', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url, headers }),
  })
  const data = await response.json()
  if (data.error) throw new Error(data.error)
  return JSON.stringify({ status: data.status, body: data.body })
}

export function isGenerateWrapped(block: AnthropicContentBlock): boolean {
  return block.type === 'tool_use' && block.name === 'generate_wrapped'
}

export function extractWrappedData(block: AnthropicContentBlock): WrappedData {
  const input = block.input as WrappedData
  return {
    ...input,
    generatedAt: new Date().toISOString(),
  }
}
