import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { HarnessEditor } from '@/components/harness/HarnessEditor'
import { DEFAULT_HARNESSES } from '@/constants/defaultHarnesses'
import type { Harness } from '@/types'

export function HarnessLibraryPage() {
  const [harnesses, setHarnesses] = useState<Harness[]>(DEFAULT_HARNESSES)
  const [editing, setEditing] = useState<Harness | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)

  const openNew = () => {
    setEditing(null)
    setEditorOpen(true)
  }

  const openEdit = (h: Harness) => {
    setEditing(h)
    setEditorOpen(true)
  }

  const handleSave = (saved: Harness) => {
    setHarnesses((prev) => {
      const idx = prev.findIndex((h) => h.id === saved.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = saved
        return next
      }
      return [...prev, saved]
    })
  }

  const handleDelete = (id: string) => {
    setHarnesses((prev) => prev.filter((h) => h.id !== id))
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">하네스 라이브러리</h1>
          <p className="text-muted-foreground text-sm mt-1">
            CLAUDE.md + settings.json + hooks 패키지
          </p>
        </div>
        <Button onClick={openNew} className="gap-2">
          <Plus size={15} />
          새 하네스
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {harnesses.map((h) => (
          <HarnessRow
            key={h.id}
            harness={h}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <HarnessEditor
        harness={editing}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}

function HarnessRow({
  harness,
  onEdit,
  onDelete,
}: {
  harness: Harness
  onEdit: (h: Harness) => void
  onDelete: (id: string) => void
}) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{harness.name}</p>
            <p className="text-xs text-muted-foreground">v{harness.version}</p>
          </div>
          <Badge variant="outline" className="text-xs shrink-0">{harness.category}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-2">
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {harness.description || '설명 없음'}
        </p>
      </CardContent>
      <CardFooter className="gap-2 pt-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-1.5"
          onClick={() => onEdit(harness)}
        >
          <Pencil size={13} />
          편집
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onDelete(harness.id)}
          className="text-destructive border-destructive/40 hover:bg-destructive/10"
          aria-label="삭제"
        >
          <Trash2 size={13} />
        </Button>
      </CardFooter>
    </Card>
  )
}
