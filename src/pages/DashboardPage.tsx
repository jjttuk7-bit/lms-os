import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ResourceBar } from '@/components/workspace/ResourceBar'
import { WorkspaceCard } from '@/components/workspace/WorkspaceCard'
import { PRESETS } from '@/constants/presets'
import type { Workspace } from '@/types'

const MOCK_WORKSPACES: Workspace[] = [
  {
    id: 'ws-001',
    userId: 'user-1',
    name: 'My SaaS Project',
    presetId: 'nextjs-saas',
    harnessId: 'h-frontend',
    skillIds: ['s-review', 's-debug'],
    mcpServerIds: [],
    uiMode: 'terminal',
    status: 'running',
    createdAt: '2026-05-10T10:00:00Z',
    updatedAt: '2026-05-16T08:30:00Z',
  },
  {
    id: 'ws-002',
    userId: 'user-1',
    name: 'API Server',
    presetId: 'fastapi',
    harnessId: 'h-backend',
    skillIds: ['s-test'],
    mcpServerIds: [],
    uiMode: 'terminal',
    status: 'idle',
    createdAt: '2026-05-12T14:00:00Z',
    updatedAt: '2026-05-15T22:00:00Z',
  },
  {
    id: 'ws-003',
    userId: 'user-1',
    name: 'CLI Tool Experiment',
    presetId: 'rust-cli',
    harnessId: 'h-general',
    skillIds: [],
    mcpServerIds: [],
    uiMode: 'terminal',
    status: 'stopped',
    createdAt: '2026-05-08T09:00:00Z',
    updatedAt: '2026-05-14T18:00:00Z',
  },
]

const PRESET_MAP = Object.fromEntries(PRESETS.map((p) => [p.id, p.name]))

export function DashboardPage() {
  const navigate = useNavigate()
  const [workspaces, setWorkspaces] = useState<Workspace[]>(MOCK_WORKSPACES)

  const activeCount = workspaces.filter((w) => w.status === 'running').length

  const handleResume = (id: string) => {
    navigate(`/workspace/${id}`)
  }

  const handleDelete = (id: string) => {
    setWorkspaces((prev) => prev.filter((w) => w.id !== id))
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">대시보드</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            워크스페이스를 선택하거나 새로 만드세요.
          </p>
        </div>
        <Button onClick={() => navigate('/workspace/new')} className="gap-2">
          <Plus size={16} />
          새 워크스페이스
        </Button>
      </div>

      <ResourceBar
        activeCount={activeCount}
        maxCount={3}
        cpu={24}
        ram={38}
        gpu={0}
      />

      {workspaces.length === 0 ? (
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
              onResume={handleResume}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}
