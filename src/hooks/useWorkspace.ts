import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { Workspace } from '@/types'

function rowToWorkspace(row: Record<string, unknown>): Workspace {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    name: row.name as string,
    presetId: row.preset_id as string,
    harnessId: row.harness_id as string,
    skillIds: (row.skill_ids as string[]) ?? [],
    mcpServerIds: (row.mcp_server_ids as string[]) ?? [],
    uiMode: (row.ui_mode as 'terminal' | 'chat') ?? 'terminal',
    status: (row.status as Workspace['status']) ?? 'idle',
    startPrompt: row.start_prompt as string | undefined,
    sandboxId: row.sandbox_id as string | undefined,
    snapshotUrl: row.snapshot_url as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

export function useWorkspace(id: string | undefined) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) { setLoading(false); return }

    supabase
      .from('workspaces')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error: e }) => {
        if (e) setError(e.message)
        else setWorkspace(rowToWorkspace(data))
        setLoading(false)
      })

    // Realtime 상태 동기화
    const channel = supabase
      .channel(`workspace:${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'workspaces', filter: `id=eq.${id}` },
        (payload) => setWorkspace(rowToWorkspace(payload.new as Record<string, unknown>)),
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [id])

  return { workspace, loading, error }
}
