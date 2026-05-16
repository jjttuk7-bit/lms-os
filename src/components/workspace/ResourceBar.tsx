import { Badge } from '@/components/ui/badge'
import { Cpu, HardDrive, Zap } from 'lucide-react'

interface ResourceBarProps {
  activeCount: number
  maxCount: number
  cpu: number
  ram: number
  gpu?: number
}

export function ResourceBar({ activeCount, maxCount, cpu, ram, gpu }: ResourceBarProps) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 rounded-lg border border-border bg-muted/30">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{activeCount}</span>
        <span>/</span>
        <span>{maxCount}</span>
        <span className="ml-1">활성 워크스페이스</span>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="flex items-center gap-1 text-xs">
          <Cpu size={11} />
          CPU {cpu}%
        </Badge>
        <Badge variant="secondary" className="flex items-center gap-1 text-xs">
          <HardDrive size={11} />
          RAM {ram}%
        </Badge>
        {gpu !== undefined && (
          <Badge variant="secondary" className="flex items-center gap-1 text-xs">
            <Zap size={11} />
            GPU {gpu}%
          </Badge>
        )}
      </div>
    </div>
  )
}
