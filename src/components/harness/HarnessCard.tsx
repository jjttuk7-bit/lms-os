import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Harness } from '@/types'

interface HarnessCardProps {
  harness: Harness
  selected?: boolean
  onSelect?: (id: string) => void
}

export function HarnessCard({ harness, selected, onSelect }: HarnessCardProps) {
  return (
    <Card
      onClick={() => onSelect?.(harness.id)}
      className={cn(
        'flex flex-col',
        onSelect && 'cursor-pointer hover:border-primary/60 transition-colors',
        selected && 'border-primary ring-1 ring-primary',
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-medium text-sm">{harness.name}</p>
            <p className="text-xs text-muted-foreground">v{harness.version}</p>
          </div>
          <Badge variant="outline" className="text-xs shrink-0">{harness.category}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{harness.description}</p>
        <Button
          size="sm"
          variant="ghost"
          className="w-full gap-1.5 text-xs h-7"
          onClick={(e) => {
            e.stopPropagation()
          }}
        >
          <FileText size={12} />
          CLAUDE.md 미리보기
        </Button>
      </CardContent>
    </Card>
  )
}
