import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  Square,
  Terminal as TerminalIcon,
  MessageSquare,
  Cpu,
  HardDrive,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AgentTerminal } from '@/components/agent/AgentTerminal'
import type { UIMode, WorkspaceStatus } from '@/types'

const STATUS_LABEL: Record<WorkspaceStatus, string> = {
  idle: '대기',
  starting: '시작 중',
  running: '실행 중',
  paused: '일시정지',
  stopped: '중지',
  error: '오류',
}

const STATUS_COLOR: Record<WorkspaceStatus, string> = {
  idle: 'text-muted-foreground',
  starting: 'text-yellow-500',
  running: 'text-green-500',
  paused: 'text-yellow-500',
  stopped: 'text-muted-foreground',
  error: 'text-destructive',
}

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [uiMode, setUiMode] = useState<UIMode>('terminal')
  const [status] = useState<WorkspaceStatus>('running')

  const isMock = !id || id.startsWith('mock-')

  return (
    <div className="flex flex-col h-screen">
      {/* 상단 툴바 */}
      <header className="flex items-center gap-3 px-4 py-2.5 border-b border-border bg-background shrink-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="gap-1.5 text-muted-foreground hover:text-foreground -ml-1"
        >
          <ChevronLeft size={16} />
          대시보드
        </Button>

        <div className="h-4 w-px bg-border" />

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="font-medium text-sm truncate">
            {isMock ? '새 워크스페이스 (미리보기)' : `워크스페이스 ${id}`}
          </span>
          <Badge variant="outline" className="text-xs shrink-0">
            <span className={`mr-1.5 inline-block w-1.5 h-1.5 rounded-full ${STATUS_COLOR[status].replace('text-', 'bg-')}`} />
            {STATUS_LABEL[status]}
          </Badge>
        </div>

        {/* UI 모드 전환 */}
        <div className="flex items-center gap-1 bg-muted rounded-md p-1">
          <button
            onClick={() => setUiMode('terminal')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              uiMode === 'terminal'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <TerminalIcon size={13} />
            터미널
          </button>
          <button
            onClick={() => setUiMode('chat')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              uiMode === 'chat'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <MessageSquare size={13} />
            채팅
          </button>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-destructive border-destructive/40 hover:bg-destructive/10"
        >
          <Square size={13} />
          중지
        </Button>
      </header>

      {/* 메인 영역 */}
      <div className="flex flex-1 min-h-0">
        {/* 에이전트 패널 */}
        <div className="flex-1 min-w-0 p-3">
          {uiMode === 'terminal' ? (
            <div className="w-full h-full rounded-md overflow-hidden border border-border">
              <AgentTerminal sandboxId={isMock ? undefined : id} />
            </div>
          ) : (
            <ChatPlaceholder />
          )}
        </div>

        {/* 우측 사이드바 — 상태 패널 */}
        <aside className="w-64 shrink-0 border-l border-border bg-background/50 p-4 space-y-5 overflow-y-auto">
          <StatusSection status={status} isMock={isMock} />
          <ResourceSection />
          {isMock && <MockNotice />}
        </aside>
      </div>
    </div>
  )
}

function StatusSection({ status, isMock }: { status: WorkspaceStatus; isMock: boolean }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">상태</p>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">에이전트</span>
          <span className={`font-medium ${STATUS_COLOR[status]}`}>
            {STATUS_LABEL[status]}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">샌드박스</span>
          <span className="flex items-center gap-1 text-muted-foreground">
            {isMock ? (
              <>
                <WifiOff size={12} />
                미연결
              </>
            ) : (
              <>
                <Wifi size={12} className="text-green-500" />
                연결됨
              </>
            )}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">업타임</span>
          <span className="text-foreground">00:00:00</span>
        </div>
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

function ResourceBar({
  icon,
  label,
  value,
  unit,
}: {
  icon: React.ReactNode
  label: string
  value: number
  unit: string
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span>
          {value}
          {unit}
        </span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary/60 rounded-full transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

function MockNotice() {
  return (
    <div className="rounded-md border border-yellow-500/30 bg-yellow-500/5 p-3 space-y-1">
      <p className="text-xs font-medium text-yellow-600 dark:text-yellow-400">미리보기 모드</p>
      <p className="text-xs text-muted-foreground">
        E2B 샌드박스 연결 전 UI 미리보기입니다. 실제 Claude Code는 샌드박스 연결 후 실행됩니다.
      </p>
    </div>
  )
}

function ChatPlaceholder() {
  return (
    <div className="w-full h-full rounded-md border border-border flex items-center justify-center">
      <div className="text-center space-y-2">
        <MessageSquare size={32} className="mx-auto text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">채팅 모드는 Phase 3에서 구현됩니다.</p>
      </div>
    </div>
  )
}
