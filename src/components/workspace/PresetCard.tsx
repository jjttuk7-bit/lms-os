import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Preset } from '@/types'

interface PresetCardProps {
  preset: Preset
  selected: boolean
  onSelect: (id: string) => void
}

export function PresetCard({ preset, selected, onSelect }: PresetCardProps) {
  return (
    <Card
      onClick={() => onSelect(preset.id)}
      className={cn(
        'cursor-pointer transition-colors hover:border-primary/60',
        selected && 'border-primary ring-1 ring-primary',
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium text-sm">{preset.name}</p>
          {preset.isCustom && (
            <Badge variant="outline" className="text-xs">커스텀</Badge>
          )}
        </div>
        <div className="flex flex-wrap gap-1 mt-1">
          {preset.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs font-normal">
              {tag}
            </Badge>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-xs text-muted-foreground leading-relaxed">{preset.description}</p>
        <div className="flex gap-3 text-xs text-muted-foreground pt-1">
          <span>CPU {preset.cpu}코어</span>
          <span>RAM {preset.ram}GB</span>
          <span>Disk {preset.disk}GB</span>
        </div>
      </CardContent>
    </Card>
  )
}
