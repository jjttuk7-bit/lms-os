import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Sandbox } from 'e2b'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.VITE_SUPABASE_ANON_KEY!,
)

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { workspaceId, claudeMd, settingsJson, skills } = req.body as {
    workspaceId: string
    claudeMd?: string
    settingsJson?: Record<string, unknown>
    skills?: Array<{ name: string; content: string }>
  }

  if (!workspaceId) return res.status(400).json({ error: 'workspaceId required' })

  try {
    const sandbox = await Sandbox.create({
      apiKey: process.env.E2B_API_KEY!,
      timeoutMs: 10 * 60 * 1000, // 10분
    })

    // CLAUDE.md 주입
    if (claudeMd) {
      await sandbox.files.write('/home/user/CLAUDE.md', claudeMd)
    }

    // settings.json 주입
    await sandbox.files.makeDir('/home/user/.claude')
    if (settingsJson) {
      await sandbox.files.write(
        '/home/user/.claude/settings.json',
        JSON.stringify(settingsJson, null, 2),
      )
    }

    // 스킬 파일 주입 (.claude/commands/)
    if (skills && skills.length > 0) {
      await sandbox.files.makeDir('/home/user/.claude/commands')
      for (const skill of skills) {
        await sandbox.files.write(
          `/home/user/.claude/commands/${skill.name}.md`,
          skill.content,
        )
      }
    }

    // 워크스페이스 디렉터리 생성
    await sandbox.files.makeDir('/home/user/workspace')

    // Supabase 워크스페이스 상태 업데이트
    await supabase
      .from('workspaces')
      .update({ sandbox_id: sandbox.sandboxId, status: 'running' })
      .eq('id', workspaceId)

    return res.status(200).json({ sandboxId: sandbox.sandboxId })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return res.status(500).json({ error: message })
  }
}
