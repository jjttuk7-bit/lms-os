import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Skill } from '@/types'

function rowToSkill(row: Record<string, unknown>): Skill {
  return {
    id: row.id as string,
    name: row.name as string,
    command: row.command as string,
    description: row.description as string,
    content: row.content as string,
    isBuiltIn: (row.is_built_in as boolean) ?? false,
  }
}

export function useSkills() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error: e } = await supabase
      .from('skills')
      .select('*')
      .order('created_at', { ascending: true })
    if (e) { setError(e.message); setLoading(false); return }
    setSkills((data ?? []).map(rowToSkill))
    setError(null)
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const upsert = async (s: Skill, userId: string) => {
    const payload = {
      id: s.id,
      user_id: userId,
      name: s.name,
      command: s.command,
      description: s.description,
      content: s.content,
      is_built_in: false,
    }
    const { data, error: e } = await supabase
      .from('skills')
      .upsert(payload)
      .select()
      .single()
    if (e) return { error: e.message }
    const saved = rowToSkill(data)
    setSkills((prev) => {
      const idx = prev.findIndex((x) => x.id === saved.id)
      return idx >= 0 ? prev.map((x, i) => (i === idx ? saved : x)) : [...prev, saved]
    })
    return { data: saved }
  }

  const remove = async (id: string) => {
    await supabase.from('skills').delete().eq('id', id)
    setSkills((prev) => prev.filter((s) => s.id !== id))
  }

  return { skills, loading, error, refetch: fetch, upsert, remove }
}
