import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Skill } from '@/types'

interface SkillCardProps {
  skill: Skill
  selected?: boolean
  onToggle?: (id: string) => void
}

export function SkillCard({ skill, selected, onToggle }: SkillCardProps) {
  return (
    <Card
      onClick={() => onToggle?.(skill.id)}
      className={cn(
        'flex flex-col',
        onToggle && 'cursor-pointer hover:border-primary/60 transition-colors',
        selected && 'border-primary ring-1 ring-primary',
      )}
    >
      <CardHeader className="pb-1">
        <div className="flex items-center justify-between gap-2">
          <code className="text-sm font-medium text-primary">{skill.command}</code>
          {skill.isBuiltIn && (
            <Badge variant="secondary" className="text-xs">내장</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground leading-relaxed">{skill.description}</p>
      </CardContent>
    </Card>
  )
}
