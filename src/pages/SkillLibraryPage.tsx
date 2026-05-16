import { useState } from 'react'
import { Plus, Pencil, Trash2, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { SkillEditor } from '@/components/skill/SkillEditor'
import { DEFAULT_SKILLS } from '@/constants/defaultSkills'
import type { Skill } from '@/types'

export function SkillLibraryPage() {
  const [skills, setSkills] = useState<Skill[]>(DEFAULT_SKILLS)
  const [editing, setEditing] = useState<Skill | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)

  const openNew = () => {
    setEditing(null)
    setEditorOpen(true)
  }

  const openEdit = (s: Skill) => {
    setEditing(s)
    setEditorOpen(true)
  }

  const handleSave = (saved: Skill) => {
    setSkills((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = saved
        return next
      }
      return [...prev, saved]
    })
  }

  const handleDelete = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id))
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
        <Button onClick={openNew} className="gap-2">
          <Plus size={15} />
          새 스킬
        </Button>
      </div>

      {/* 내장 스킬 */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">내장 스킬</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {builtIn.map((s) => (
            <SkillRow key={s.id} skill={s} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      </section>

      {/* 커스텀 스킬 */}
      {custom.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">커스텀 스킬</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {custom.map((s) => (
              <SkillRow key={s.id} skill={s} onEdit={openEdit} onDelete={handleDelete} />
            ))}
          </div>
        </section>
      )}

      {custom.length === 0 && (
        <div
          onClick={openNew}
          className="rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground text-sm cursor-pointer hover:border-primary/40 hover:text-foreground transition-colors"
        >
          <Plus size={20} className="mx-auto mb-2 opacity-50" />
          커스텀 스킬을 추가하세요
        </div>
      )}

      <SkillEditor
        skill={editing}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}

function SkillRow({
  skill,
  onEdit,
  onDelete,
}: {
  skill: Skill
  onEdit: (s: Skill) => void
  onDelete: (id: string) => void
}) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-1">
        <div className="flex items-center justify-between gap-2">
          <code className="text-sm font-medium text-primary">{skill.command}</code>
          {skill.isBuiltIn ? (
            <Badge variant="secondary" className="text-xs gap-1">
              <Lock size={10} />
              내장
            </Badge>
          ) : (
            <Badge variant="outline" className="text-xs">커스텀</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-2">
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {skill.description || '설명 없음'}
        </p>
      </CardContent>
      <CardFooter className="gap-2 pt-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-1.5"
          onClick={() => onEdit(skill)}
        >
          <Pencil size={13} />
          {skill.isBuiltIn ? '복사 후 편집' : '편집'}
        </Button>
        {!skill.isBuiltIn && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onDelete(skill.id)}
            className="text-destructive border-destructive/40 hover:bg-destructive/10"
            aria-label="삭제"
          >
            <Trash2 size={13} />
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
