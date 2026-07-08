export const runtime = 'edge'

const ALLOWED_MODELS = new Set(['claude-opus-4-8'])
const MAX_TOKENS_LIMIT = 8096

export async function POST(request: Request) {
  // Validate Content-Type
  const ct = request.headers.get('content-type') || ''
  if (!ct.includes('application/json')) {
    return Response.json({ error: 'Invalid content type' }, { status: 400 })
  }

  let parsed: Record<string, unknown>
  try {
    parsed = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  // Whitelist allowed models
  if (!parsed.model || !ALLOWED_MODELS.has(parsed.model as string)) {
    return Response.json({ error: 'Model not allowed' }, { status: 400 })
  }

  // Cap max_tokens to prevent runaway costs
  const requestedTokens = typeof parsed.max_tokens === 'number' ? parsed.max_tokens : 0
  if (requestedTokens > MAX_TOKENS_LIMIT) {
    return Response.json({ error: 'max_tokens exceeds limit' }, { status: 400 })
  }

  // Only allow streaming requests from this app
  if (parsed.stream !== true) {
    return Response.json({ error: 'Only streaming requests are allowed' }, { status: 400 })
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(parsed),
  })

  return new Response(response.body, {
    status: response.status,
    headers: {
      'content-type': response.headers.get('content-type') ?? 'text/event-stream',
      'cache-control': 'no-cache, no-store',
      'x-accel-buffering': 'no',
    },
  })
}
