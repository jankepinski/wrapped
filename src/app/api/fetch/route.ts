export const runtime = 'edge'

const PRIVATE_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^192\.168\./,
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[01])\./,
  /^::1$/,
  /^fd[0-9a-f]{2}:/i,
  /^0\./,
]

export async function POST(request: Request) {
  const { url, headers: extraHeaders = {} } = await request.json()

  if (typeof url !== 'string' || !url.startsWith('https://')) {
    return Response.json({ error: 'Only HTTPS URLs are allowed' }, { status: 400 })
  }

  let hostname: string
  try {
    hostname = new URL(url).hostname
  } catch {
    return Response.json({ error: 'Invalid URL' }, { status: 400 })
  }

  if (PRIVATE_PATTERNS.some(p => p.test(hostname))) {
    return Response.json({ error: 'Private/internal URLs are not allowed' }, { status: 403 })
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'user-agent': 'WrappedApp/1.0 (profile stats generator)',
        accept: 'application/json, text/plain',
        ...extraHeaders,
      },
      signal: AbortSignal.timeout(10000),
      redirect: 'follow',
    })

    const text = await response.text()
    return Response.json({
      status: response.status,
      body: text.slice(0, 50000),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Fetch failed'
    return Response.json({ error: message }, { status: 502 })
  }
}
