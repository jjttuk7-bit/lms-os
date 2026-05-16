import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft, Square, Play, Terminal as TerminalIcon,
  MessageSquare, Cpu, HardDrive, Wifi, WifiOff, Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AgentTerminal } from '@/components/agent/AgentTerminal'
import { useWorkspace } from '@/hooks/useWorkspace'
import { useHarnesses } from '@/hooks/useHarnesses'
import { useSkills } from '@/hooks/useSkills'
import type { UIMode, WorkspaceStatus } from '@/types'

const STATUS_LABEL: Record<WorkspaceStatus, string> = {
  idle: '대기', starting: '시작 중', running: '실행 중',
  paused: '일시정지', stopped: '중지', error: '오류',
}
const STATUS_DOT: Record<WorkspaceStatus, string> = {
  idle: 'bg-muted-foreground/40', starting: 'bg-yellow-500 animate-pulse',
  running: 'bg-green-500', paused: 'bg-yellow-500',
  stopped: 'bg-muted-foreground/40', error: 'bg-destructive',
}

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { workspace, loading } = useWorkspace(id)
  const { harnesses } = useHarnesses()
  const { skills } = useSkills()
  const [uiMode, setUiMode] = useState<UIMode>('terminal')
  const [sandboxStarting, setSandboxStarting] = useState(false)
  const [sandboxStopping, setSandboxStopping] = useState(false)

  const status: WorkspaceStatus = workspace?.status ?? 'idle'
  const sandboxId = workspace?.sandboxId
  const isRunning = status === 'running' && !!sandboxId

  const handleStart = async () => {
    if (!workspace) return
    setSandboxStarting(true)

    const harness = harnesses.find((h) => h.id === workspace.harnessId)
    const selectedSkills = skills.filter((s) => workspace.skillIds.includes(s.id))

    await fetch('/api/sandbox/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceId: workspace.id,
        claudeMd: harness?.claudeMd,
        settingsJson: harness?.settingsJson,
        skills: selectedSkills.map((s) => ({ name: s.name, content: s.content })),
      }),
    })

    setSandboxStarting(false)
  }

  const handleStop = async () => {
    if (!sandboxId || !workspace) return
    setSandboxStopping(true)
    await fetch('/api/sandbox/destroy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sandboxId, workspaceId: workspace.id }),
    })
    setSandboxStopping(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 size={20} className="animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen">
      {/* 툴바 */}
      <header className="flex items-center gap-3 px-4 py-2.5 border-b border-border bg-background shrink-0">
        <Button
          variant="ghost" size="sm"
          onClick={() => navigate('/')}
          className="gap-1.5 text-muted-foreground hover:text-foreground -ml-1"
        >
          <ChevronLeft size={16} />대시보드
        </Button>

        <div className="h-4 w-px bg-border" />

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="font-medium text-sm truncate">{workspace?.name ?? '워크스페이스'}</span>
          <Badge variant="outline" className="text-xs shrink-0">
            <span className={`mr-1.5 inline-block w-1.5 h-1.5 rounded-full ${STATUS_DOT[status]}`} />
            {STATUS_LABEL[status]}
          </Badge>
        </div>

        {/* UI 모드 전환 */}
        <div className="flex items-center gap-1 bg-muted rounded-md p-1">
          {(['terminal', 'chat'] as UIMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setUiMode(mode)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                uiMode === mode ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {mode === 'terminal' ? <TerminalIcon size={13} /> : <MessageSquare size={13} />}
              {mode === 'terminal' ? '터미널' : '채팅'}
            </button>
          ))}
        </div>

        {/* 시작 / 중지 */}
        {!isRunning ? (
          <Button
            size="sm"
            onClick={handleStart}
            disabled={sandboxStarting}
            className="gap-1.5"
          >
            {sandboxStarting ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
            {sandboxStarting ? '시작 중...' : '시작'}
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={handleStop}
            disabled={sandboxStopping}
            className="gap-1.5 text-destructive border-destructive/40 hover:bg-destructive/10"
          >
            {sandboxStopping ? <Loader2 size={13} className="animate-spin" /> : <Square size={13} />}
            중지
          </Button>
        )}
      </header>

      {/* 메인 */}
      <div className="flex flex-1 min-h-0">
        <div className="flex-1 min-w-0 p-3">
          {uiMode === 'terminal' ? (
            <div className="w-full h-full rounded-md overflow-hidden border border-border">
              <AgentTerminal sandboxId={sandboxId} />
            </div>
          ) : (
            <div className="w-full h-full rounded-md border border-border flex items-center justify-center">
              <div className="text-center space-y-2">
                <MessageSquare size={32} className="mx-auto text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">채팅 모드는 Phase 3.5에서 구현됩니다.</p>
              </div>
            </div>
          )}
        </div>

        {/* 상태 사이드바 */}
        <aside className="w-60 shrink-0 border-l border-border bg-background/50 p-4 space-y-5 overflow-y-auto">
          <StatusSection status={status} sandboxId={sandboxId} />
          <ResourceSection />
          {!isRunning && status === 'idle' && (
            <div className="rounded-md border border-border bg-muted/30 p-3 space-y-1">
              <p className="text-xs font-medium">시작 안내</p>
              <p className="text-xs text-muted-foreground">
                상단 <strong>시작</strong> 버튼을 누르면 E2B 샌드박스가 생성되고 하네스가 주입됩니다.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

function StatusSection({ status, sandboxId }: { status: WorkspaceStatus; sandboxId?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">상태</p>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">에이전트</span>
          <span className="font-medium">{STATUS_LABEL[status]}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">샌드박스</span>
          <span className="flex items-center gap-1 text-muted-foreground">
            {sandboxId ? <><Wifi size={12} className="text-green-500" />연결됨</> : <><WifiOff size={12} />미연결</>}
          </span>
        </div>
        {sandboxId && (
          <div className="flex items-start justify-between text-xs gap-2">
            <span className="text-muted-foreground shrink-0">ID</span>
            <code className="text-muted-foreground truncate">{sandboxId.slice(0, 16)}…</code>
          </div>
        )}
      </div>
    </div>
  )
}

function ResourceSection() {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">리소스</p>
      <div className="space-y-3">
        <ResourceBar icon={<Cpu size={12} />} label="CPU" value={0} unit="%" />
        <ResourceBar icon={<HardDrive size={12} />} label="RAM" value={0} unit="%" />
      </div>
    </div>
  )
}

function ResourceBar({ icon, label, value, unit }: { icon: React.ReactNode; label: string; value: number; unit: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1">{icon}{label}</span>
        <span>{value}{unit}</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div className="h-full bg-primary/60 rounded-full transition-all" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
