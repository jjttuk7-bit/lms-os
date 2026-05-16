import { useState, useEffect, useCallback } from 'react'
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

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error: e } = await supabase
      .from('workspaces')
      .select('*')
      .order('updated_at', { ascending: false })
    if (e) { setError(e.message); setLoading(false); return }
    setWorkspaces((data ?? []).map(rowToWorkspace))
    setError(null)
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const create = async (ws: Omit<Workspace, 'id' | 'createdAt' | 'updatedAt'>) => {
    const { data, error: e } = await supabase
      .from('workspaces')
      .insert({
        user_id: ws.userId,
        name: ws.name,
        preset_id: ws.presetId,
        harness_id: ws.harnessId || null,
        skill_ids: ws.skillIds,
        mcp_server_ids: ws.mcpServerIds,
        ui_mode: ws.uiMode,
        status: ws.status,
        start_prompt: ws.startPrompt || null,
      })
      .select()
      .single()
    if (e) return { error: e.message }
    setWorkspaces((prev) => [rowToWorkspace(data), ...prev])
    return { data: rowToWorkspace(data) }
  }

  const remove = async (id: string) => {
    await supabase.from('workspaces').delete().eq('id', id)
    setWorkspaces((prev) => prev.filter((w) => w.id !== id))
  }

  return { workspaces, loading, error, refetch: fetch, create, remove }
}
