import { PRESETS } from '@/constants/presets'
import { PresetCard } from './PresetCard'

interface PresetSelectorProps {
  selectedId: string
  onSelect: (id: string) => void
}

export function PresetSelector({ selectedId, onSelect }: PresetSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold">프리셋 선택</h2>
        <p className="text-sm text-muted-foreground mt-0.5">개발 환경 템플릿을 고르세요.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PRESETS.map((preset) => (
          <PresetCard
            key={preset.id}
            preset={preset}
            selected={selectedId === preset.id}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  )
}
