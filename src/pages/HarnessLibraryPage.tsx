import { useState } from 'react'
import { Plus, Pencil, Trash2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { HarnessEditor } from '@/components/harness/HarnessEditor'
import { useHarnesses } from '@/hooks/useHarnesses'
import { useAuth } from '@/hooks/useAuth'
import type { Harness } from '@/types'

export function HarnessLibraryPage() {
  const { user } = useAuth()
  const { harnesses, loading, error, upsert, remove, refetch } = useHarnesses()
  const [editing, setEditing] = useState<Harness | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)

  const openNew = () => { setEditing(null); setEditorOpen(true) }
  const openEdit = (h: Harness) => { setEditing(h); setEditorOpen(true) }

  const handleSave = async (saved: Harness) => {
    if (!user) return
    await upsert(saved, user.id)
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
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={refetch} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </Button>
          <Button onClick={openNew} className="gap-2">
            <Plus size={15} />
            새 하네스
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
            <div key={i} className="rounded-lg border border-border h-36 animate-pulse bg-muted/40" />
          ))}
        </div>
      ) : harnesses.length === 0 ? (
        <div
          onClick={openNew}
          className="rounded-lg border border-dashed border-border p-16 text-center text-muted-foreground text-sm cursor-pointer hover:border-primary/40 hover:text-foreground transition-colors"
        >
          <Plus size={20} className="mx-auto mb-2 opacity-50" />
          첫 하네스를 만들어보세요
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {harnesses.map((h) => (
            <HarnessRow key={h.id} harness={h} onEdit={openEdit} onDelete={remove} />
          ))}
        </div>
      )}

      <HarnessEditor
        harness={editing}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}

function HarnessRow({ harness, onEdit, onDelete }: { harness: Harness; onEdit: (h: Harness) => void; onDelete: (id: string) => void }) {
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
        <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => onEdit(harness)}>
          <Pencil size={13} />편집
        </Button>
        <Button size="sm" variant="outline" onClick={() => onDelete(harness.id)} className="text-destructive border-destructive/40 hover:bg-destructive/10" aria-label="삭제">
          <Trash2 size={13} />
        </Button>
      </CardFooter>
    </Card>
  )
}
