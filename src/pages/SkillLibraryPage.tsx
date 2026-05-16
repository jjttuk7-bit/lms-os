import { useState } from 'react'
import { Plus, Pencil, Trash2, Lock, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { SkillEditor } from '@/components/skill/SkillEditor'
import { useSkills } from '@/hooks/useSkills'
import { useAuth } from '@/hooks/useAuth'
import type { Skill } from '@/types'

export function SkillLibraryPage() {
  const { user } = useAuth()
  const { skills, loading, error, upsert, remove, refetch } = useSkills()
  const [editing, setEditing] = useState<Skill | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)

  const openNew = () => { setEditing(null); setEditorOpen(true) }
  const openEdit = (s: Skill) => { setEditing(s); setEditorOpen(true) }

  const handleSave = async (saved: Skill) => {
    if (!user) return
    await upsert(saved, user.id)
  }

  const builtIn = skills.filter((s) => s.isBuiltIn)
  const custom = skills.filter((s) => !s.isBuiltIn)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">스킬 라이브러리</h1>
          <p className="text-muted-foreground text-sm mt-1">
            슬래시 커맨드 모음 — Claude Code에 주입되는 .md 파일
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={refetch} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </Button>
          <Button onClick={openNew} className="gap-2">
            <Plus size={15} />
            새 스킬
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-lg border border-border h-28 animate-pulse bg-muted/40" />
          ))}
        </div>
      ) : (
        <>
          {builtIn.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">내장 스킬</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {builtIn.map((s) => <SkillRow key={s.id} skill={s} onEdit={openEdit} onDelete={remove} />)}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">커스텀 스킬</h2>
            {custom.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {custom.map((s) => <SkillRow key={s.id} skill={s} onEdit={openEdit} onDelete={remove} />)}
              </div>
            ) : (
              <div onClick={openNew} className="rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground text-sm cursor-pointer hover:border-primary/40 hover:text-foreground transition-colors">
                <Plus size={20} className="mx-auto mb-2 opacity-50" />
                커스텀 스킬을 추가하세요
              </div>
            )}
          </section>
        </>
      )}

      <SkillEditor skill={editing} open={editorOpen} onClose={() => setEditorOpen(false)} onSave={handleSave} />
    </div>
  )
}

function SkillRow({ skill, onEdit, onDelete }: { skill: Skill; onEdit: (s: Skill) => void; onDelete: (id: string) => void }) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-1">
        <div className="flex items-center justify-between gap-2">
          <code className="text-sm font-medium text-primary">{skill.command}</code>
          {skill.isBuiltIn
            ? <Badge variant="secondary" className="text-xs gap-1"><Lock size={10} />내장</Badge>
            : <Badge variant="outline" className="text-xs">커스텀</Badge>
          }
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-2">
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{skill.description || '설명 없음'}</p>
      </CardContent>
      <CardFooter className="gap-2 pt-2">
        <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => onEdit(skill)}>
          <Pencil size={13} />{skill.isBuiltIn ? '복사 후 편집' : '편집'}
        </Button>
        {!skill.isBuiltIn && (
          <Button size="sm" variant="outline" onClick={() => onDelete(skill.id)} className="text-destructive border-destructive/40 hover:bg-destructive/10" aria-label="삭제">
            <Trash2 size={13} />
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
