import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Sandbox } from 'e2b'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.VITE_SUPABASE_ANON_KEY!,
)

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { sandboxId, workspaceId } = req.body as {
    sandboxId: string
    workspaceId: string
  }

  if (!sandboxId) return res.status(400).json({ error: 'sandboxId required' })

  try {
    const sandbox = await Sandbox.connect(sandboxId, {
      apiKey: process.env.E2B_API_KEY!,
    })
    await sandbox.kill()

    if (workspaceId) {
      await supabase
        .from('workspaces')
        .update({ sandbox_id: null, status: 'stopped' })
        .eq('id', workspaceId)
    }

    return res.status(200).json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return res.status(500).json({ error: message })
  }
}
