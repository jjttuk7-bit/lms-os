import { useState } from 'react'
import { Plus, Code2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MCPServerCard } from '@/components/mcp/MCPServerCard'
import { MCPEditor } from '@/components/mcp/MCPEditor'
import { DEFAULT_MCP_SERVERS } from '@/constants/defaultMCPServers'
import type { MCPServer } from '@/types'

export function MCPHubPage() {
  const [servers, setServers] = useState<MCPServer[]>(DEFAULT_MCP_SERVERS)
  const [editing, setEditing] = useState<MCPServer | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)

  const openNew = () => {
    setEditing(null)
    setEditorOpen(true)
  }

  const openEdit = (s: MCPServer) => {
    setEditing(s)
    setEditorOpen(true)
  }

  const handleSave = (saved: MCPServer) => {
    setServers((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = saved
        return next
      }
      return [...prev, saved]
    })
  }

  const handleToggle = (id: string) => {
    setServers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isEnabled: !s.isEnabled } : s)),
    )
  }

  const handleDelete = (id: string) => {
    setServers((prev) => prev.filter((s) => s.id !== id))
  }

  const enabled = servers.filter((s) => s.isEnabled)
  const disabled = servers.filter((s) => !s.isEnabled)

  return (
    <div className="p-6 space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">MCP Hub</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Model Context Protocol 서버 연결 및 관리
          </p>
        </div>
        <Button onClick={openNew} className="gap-2">
          <Plus size={15} />
          새 MCP 서버
        </Button>
      </div>

      {/* 활성 카운터 */}
      <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={`inline-block w-2 h-2 rounded-full ${enabled.length > 0 ? 'bg-green-500' : 'bg-muted-foreground/40'}`} />
          <span className="text-sm">
            <span className="font-medium">{enabled.length}</span>
            <span className="text-muted-foreground"> / {servers.length} 서버 활성</span>
          </span>
        </div>
        {enabled.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Code2 size={12} />
            세션 시작 시 자동으로 settings.json에 주입됩니다.
          </div>
        )}
      </div>

      {/* 활성 서버 */}
      {enabled.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">활성</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {enabled.map((s) => (
              <MCPServerCard
                key={s.id}
                server={s}
                onToggle={handleToggle}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </section>
      )}

      {/* 비활성 서버 */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          {enabled.length > 0 ? '비활성' : '서버 목록'}
        </h2>
        {disabled.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {disabled.map((s) => (
              <MCPServerCard
                key={s.id}
                server={s}
                onToggle={handleToggle}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground text-sm">
            모든 MCP 서버가 활성화되어 있습니다.
          </div>
        )}
      </section>

      {/* 커스텀 추가 유도 */}
      {servers.length === 0 && (
        <div
          onClick={openNew}
          className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground text-sm cursor-pointer hover:border-primary/40 hover:text-foreground transition-colors"
        >
          <Plus size={20} className="mx-auto mb-2 opacity-50" />
          MCP 서버를 추가하세요
        </div>
      )}

      <MCPEditor
        server={editing}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}
