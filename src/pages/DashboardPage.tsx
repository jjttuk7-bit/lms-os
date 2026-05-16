import { useNavigate } from 'react-router-dom'
import { Plus, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ResourceBar } from '@/components/workspace/ResourceBar'
import { WorkspaceCard } from '@/components/workspace/WorkspaceCard'
import { useWorkspaces } from '@/hooks/useWorkspaces'
import { PRESETS } from '@/constants/presets'

const PRESET_MAP = Object.fromEntries(PRESETS.map((p) => [p.id, p.name]))

export function DashboardPage() {
  const navigate = useNavigate()
  const { workspaces, loading, error, remove, refetch } = useWorkspaces()

  const activeCount = workspaces.filter((w) => w.status === 'running').length

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">대시보드</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            워크스페이스를 선택하거나 새로 만드세요.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={refetch} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </Button>
          <Button onClick={() => navigate('/workspace/new')} className="gap-2">
            <Plus size={16} />
            새 워크스페이스
          </Button>
        </div>
      </div>

      <ResourceBar
        activeCount={activeCount}
        maxCount={3}
        cpu={0}
        ram={0}
        gpu={0}
      />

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
      ) : workspaces.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-16 text-center">
          <p className="text-muted-foreground text-sm mb-4">워크스페이스가 없습니다.</p>
          <Button onClick={() => navigate('/workspace/new')} variant="outline" className="gap-2">
            <Plus size={15} />
            첫 워크스페이스 만들기
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {workspaces.map((ws) => (
            <WorkspaceCard
              key={ws.id}
              workspace={ws}
              presetName={PRESET_MAP[ws.presetId] ?? ws.presetId}
              onResume={(id) => navigate(`/workspace/${id}`)}
              onDelete={remove}
            />
          ))}
        </div>
      )}
    </div>
  )
}
