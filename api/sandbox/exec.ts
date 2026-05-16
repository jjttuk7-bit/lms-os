import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Sandbox } from 'e2b'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { sandboxId, command } = req.body as { sandboxId: string; command: string }
  if (!sandboxId || !command) return res.status(400).json({ error: 'sandboxId and command required' })

  // SSE 헤더
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('Access-Control-Allow-Origin', '*')

  const send = (type: 'stdout' | 'stderr' | 'exit', data: string) => {
    res.write(`data: ${JSON.stringify({ type, data })}\n\n`)
  }

  try {
    const sandbox = await Sandbox.connect(sandboxId, {
      apiKey: process.env.E2B_API_KEY!,
    })

    await sandbox.commands.run(command, {
      cwd: '/home/user/workspace',
      onStdout: (out) => send('stdout', out.line),
      onStderr: (out) => send('stderr', out.line),
      timeoutMs: 60_000,
    })

    send('exit', '0')
  } catch (err) {
    const message = err instanceof Error ? err.message : 'error'
    send('stderr', message)
    send('exit', '1')
  } finally {
    res.end()
  }
}
