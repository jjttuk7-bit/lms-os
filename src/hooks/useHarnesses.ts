import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Harness } from '@/types'

function rowToHarness(row: Record<string, unknown>): Harness {
  return {
    id: row.id as string,
    name: row.name as string,
    version: row.version as string,
    category: row.category as Harness['category'],
    description: row.description as string,
    claudeMd: row.claude_md as string,
    settingsJson: (row.settings_json as Record<string, unknown>) ?? {},
    hooksJson: (row.hooks_json as Record<string, unknown>) ?? {},
  }
}

export function useHarnesses() {
  const [harnesses, setHarnesses] = useState<Harness[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error: e } = await supabase
      .from('harnesses')
      .select('*')
      .order('created_at', { ascending: true })
    if (e) { setError(e.message); setLoading(false); return }
    setHarnesses((data ?? []).map(rowToHarness))
    setError(null)
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const upsert = async (h: Harness, userId: string) => {
    const payload = {
      id: h.id,
      user_id: userId,
      name: h.name,
      version: h.version,
      category: h.category,
      description: h.description,
      claude_md: h.claudeMd,
      settings_json: h.settingsJson,
      hooks_json: h.hooksJson ?? {},
    }
    const { data, error: e } = await supabase
      .from('harnesses')
      .upsert(payload)
      .select()
      .single()
    if (e) return { error: e.message }
    const saved = rowToHarness(data)
    setHarnesses((prev) => {
      const idx = prev.findIndex((x) => x.id === saved.id)
      return idx >= 0 ? prev.map((x, i) => (i === idx ? saved : x)) : [...prev, saved]
    })
    return { data: saved }
  }

  const remove = async (id: string) => {
    await supabase.from('harnesses').delete().eq('id', id)
    setHarnesses((prev) => prev.filter((h) => h.id !== id))
  }

  return { harnesses, loading, error, refetch: fetch, upsert, remove }
}
