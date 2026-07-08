'use client'
import { useState, useCallback } from 'react'
import { AgentEvent, WrappedData, AnthropicContentBlock, AnthropicMessage } from '../types'
import { SYSTEM_PROMPT } from './prompts'
import { TOOLS, executeFetchUrl, extractWrappedData } from './tools'

type AgentState = {
  status: 'idle' | 'running' | 'done' | 'error'
  events: AgentEvent[]
  result: WrappedData | null
  error: string | null
}

async function streamAnthropicTurn(
  messages: AnthropicMessage[],
  onEvent: (event: AgentEvent) => void
): Promise<{ blocks: AnthropicContentBlock[]; stopReason: string }> {
  const response = await fetch('/api/anthropic', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-opus-4-8',
      max_tokens: 8096,
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages,
      stream: true,
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`API error ${response.status}: ${text.slice(0, 200)}`)
  }

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  const blocks: AnthropicContentBlock[] = []
  const blocksByIndex = new Map<number, AnthropicContentBlock>()
  const partialJsonByIndex = new Map<number, string>()
  let stopReason = 'end_turn'

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const data = line.slice(6).trim()
      if (!data || data === '[DONE]') continue

      let evt: Record<string, unknown>
      try {
        evt = JSON.parse(data)
      } catch {
        continue
      }

      if (evt.type === 'content_block_start') {
        const idx = evt.index as number
        const block = { ...(evt.content_block as AnthropicContentBlock) }
        blocksByIndex.set(idx, block)
        blocks.push(block)
        partialJsonByIndex.set(idx, '')
      } else if (evt.type === 'content_block_delta') {
        const idx = evt.index as number
        const block = blocksByIndex.get(idx)
        const delta = evt.delta as { type: string; text?: string; partial_json?: string }
        if (!block) continue

        if (delta.type === 'text_delta' && delta.text) {
          block.text = (block.text || '') + delta.text
        } else if (delta.type === 'input_json_delta' && delta.partial_json) {
          partialJsonByIndex.set(idx, (partialJsonByIndex.get(idx) || '') + delta.partial_json)
        }
      } else if (evt.type === 'content_block_stop') {
        const idx = evt.index as number
        const block = blocksByIndex.get(idx)
        const partial = partialJsonByIndex.get(idx) || ''

        if (block && partial) {
          try {
            block.input = JSON.parse(partial)
          } catch {}
        }

        if (block) {
          if (block.type === 'server_tool_use' && block.name === 'web_search') {
            const q = (block.input as { query?: string })?.query
            if (q) onEvent({ type: 'searching', query: q })
          }
          if (block.type === 'tool_use' && block.name === 'fetch_url') {
            const u = (block.input as { url?: string })?.url
            if (u) onEvent({ type: 'fetching', url: u })
          }
        }
      } else if (evt.type === 'message_delta') {
        const delta = evt.delta as { stop_reason?: string }
        if (delta.stop_reason) stopReason = delta.stop_reason
      }
    }
  }

  return { blocks, stopReason }
}

export function useAgent() {
  const [state, setState] = useState<AgentState>({
    status: 'idle',
    events: [],
    result: null,
    error: null,
  })

  const addEvent = useCallback((event: AgentEvent) => {
    setState(s => ({ ...s, events: [...s.events, event] }))
  }, [])

  const run = useCallback(
    async (input: string) => {
      setState({ status: 'running', events: [], result: null, error: null })
      addEvent({ type: 'thinking', message: `Analyzing profile: ${input}` })

      const messages: AnthropicMessage[] = [
        { role: 'user', content: `Generate a Wrapped profile for: ${input}` },
      ]

      let iterations = 0
      const MAX_ITERATIONS = 25

      try {
        while (iterations < MAX_ITERATIONS) {
          iterations++

          const { blocks, stopReason } = await streamAnthropicTurn(messages, addEvent)

          // Append assistant turn to history
          messages.push({ role: 'assistant', content: blocks })

          // Check if generate_wrapped was called (stop_reason will be tool_use)
          const generateBlock = blocks.find(
            b => b.type === 'tool_use' && b.name === 'generate_wrapped'
          )
          if (generateBlock) {
            const wrappedData = extractWrappedData(generateBlock)
            addEvent({ type: 'done', data: wrappedData })
            setState(s => ({ ...s, status: 'done', result: wrappedData }))
            return
          }

          if (stopReason === 'pause_turn') {
            // Server tool (web_search) ran - continue without adding user message
            addEvent({ type: 'thinking', message: 'Processing search results...' })
            continue
          }

          if (stopReason === 'tool_use') {
            // Execute custom tool calls
            const toolCalls = blocks.filter(
              b => b.type === 'tool_use' && b.name !== 'generate_wrapped'
            )
            if (toolCalls.length === 0) break

            const toolResults: AnthropicContentBlock[] = await Promise.all(
              toolCalls.map(async block => {
                if (block.name === 'fetch_url') {
                  const inp = block.input as { url: string; headers?: Record<string, string> }
                  try {
                    const result = await executeFetchUrl(inp.url, inp.headers)
                    addEvent({ type: 'found', summary: `Got data from ${new URL(inp.url).hostname}` })
                    return {
                      type: 'tool_result' as const,
                      tool_use_id: block.id!,
                      content: result,
                    }
                  } catch (err) {
                    return {
                      type: 'tool_result' as const,
                      tool_use_id: block.id!,
                      content: `Error: ${err instanceof Error ? err.message : 'fetch failed'}`,
                      is_error: true,
                    }
                  }
                }
                return {
                  type: 'tool_result' as const,
                  tool_use_id: block.id!,
                  content: 'Unknown tool',
                  is_error: true,
                }
              })
            )

            messages.push({ role: 'user', content: toolResults })
            addEvent({ type: 'thinking', message: 'Analyzing collected data...' })
            continue
          }

          if (stopReason === 'end_turn') {
            throw new Error('Agent finished without generating Wrapped data. Please try again.')
          }

          break
        }

        if (iterations >= MAX_ITERATIONS) {
          throw new Error('Agent reached maximum iterations. Please try again.')
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        addEvent({ type: 'error', message })
        setState(s => ({ ...s, status: 'error', error: message }))
      }
    },
    [addEvent]
  )

  return { state, run }
}
