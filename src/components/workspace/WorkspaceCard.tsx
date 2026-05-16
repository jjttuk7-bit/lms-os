import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Play, Trash2 } from 'lucide-react'
import type { Workspace, WorkspaceStatus } from '@/types'

const STATUS_LABEL: Record<WorkspaceStatus, string> = {
  idle: '대기',
  starting: '시작 중',
  running: '실행 중',
  paused: '일시정지',
  stopped: '중지',
  error: '오류',
}

const STATUS_VARIANT: Record<WorkspaceStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  idle: 'secondary',
  starting: 'outline',
  running: 'default',
  paused: 'outline',
  stopped: 'secondary',
  error: 'destructive',
}

interface WorkspaceCardProps {
  workspace: Workspace
  presetName: string
  onResume: (id: string) => void
  onDelete: (id: string) => void
}

export function WorkspaceCard({ workspace, presetName, onResume, onDelete }: WorkspaceCardProps) {
  const lastUpdated = new Date(workspace.updatedAt).toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  })

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium text-sm leading-tight">{workspace.name}</p>
          <Badge variant={STATUS_VARIANT[workspace.status]} className="shrink-0 text-xs">
            {STATUS_LABEL[workspace.status]}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{presetName}</p>
      </CardHeader>

      <CardContent className="pb-2 flex-1">
        <p className="text-xs text-muted-foreground">마지막 작업: {lastUpdated}</p>
      </CardContent>

      <CardFooter className="gap-2 pt-2">
        <Button
          size="sm"
          className="flex-1 gap-1.5"
          onClick={() => onResume(workspace.id)}
        >
          <Play size={13} />
          이어서 시작
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onDelete(workspace.id)}
          aria-label="워크스페이스 삭제"
        >
          <Trash2 size={13} />
        </Button>
      </CardFooter>
    </Card>
  )
}
