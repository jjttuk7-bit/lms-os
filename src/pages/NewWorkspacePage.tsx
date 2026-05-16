import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PresetSelector } from '@/components/workspace/PresetSelector'
import { HarnessCard } from '@/components/harness/HarnessCard'
import { SkillCard } from '@/components/skill/SkillCard'
import { AgentConfig } from '@/components/workspace/AgentConfig'
import { DEFAULT_HARNESSES } from '@/constants/defaultHarnesses'
import { DEFAULT_SKILLS } from '@/constants/defaultSkills'
import type { UIMode } from '@/types'

const STEPS = ['프리셋 선택', '하네스 & 스킬', '에이전트 설정'] as const
type StepIndex = 0 | 1 | 2

interface WizardState {
  presetId: string
  harnessId: string
  skillIds: string[]
  startPrompt: string
  uiMode: UIMode
  mcpEnabled: boolean
}

export function NewWorkspacePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<StepIndex>(0)
  const [state, setState] = useState<WizardState>({
    presetId: '',
    harnessId: '',
    skillIds: [],
    startPrompt: '',
    uiMode: 'terminal',
    mcpEnabled: false,
  })

  const canNext =
    (step === 0 && state.presetId !== '') ||
    step === 1 ||
    step === 2

  const handleSkillToggle = (id: string) => {
    setState((prev) => ({
      ...prev,
      skillIds: prev.skillIds.includes(id)
        ? prev.skillIds.filter((s) => s !== id)
        : [...prev.skillIds, id],
    }))
  }

  const handleCreate = () => {
    navigate(`/workspace/mock-${Date.now()}`)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold">새 워크스페이스</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          단계별로 환경을 구성하세요.
        </p>
      </div>

      {/* 진행 표시 바 */}
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div
              className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium shrink-0 ${
                i < step
                  ? 'bg-primary text-primary-foreground'
                  : i === step
                  ? 'bg-primary text-primary-foreground ring-2 ring-primary/30'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {i < step ? <Check size={13} /> : i + 1}
            </div>
            <span
              className={`text-xs whitespace-nowrap ${
                i === step ? 'text-foreground font-medium' : 'text-muted-foreground'
              }`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className={`h-px flex-1 ${i < step ? 'bg-primary' : 'bg-border'}`} />
            )}
          </div>
        ))}
      </div>

      {/* 단계별 콘텐츠 */}
      <div className="min-h-[400px]">
        {step === 0 && (
          <PresetSelector
            selectedId={state.presetId}
            onSelect={(id) => setState((prev) => ({ ...prev, presetId: id }))}
          />
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div>
                <h2 className="text-base font-semibold">하네스 선택</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  CLAUDE.md + settings.json 패키지를 선택하세요.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEFAULT_HARNESSES.map((h) => (
                  <HarnessCard
                    key={h.id}
                    harness={h}
                    selected={state.harnessId === h.id}
                    onSelect={(id) => setState((prev) => ({ ...prev, harnessId: id }))}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h2 className="text-base font-semibold">스킬 선택</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Claude Code에 주입할 슬래시 커맨드를 선택하세요.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEFAULT_SKILLS.map((s) => (
                  <SkillCard
                    key={s.id}
                    skill={s}
                    selected={state.skillIds.includes(s.id)}
                    onToggle={handleSkillToggle}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <AgentConfig
            startPrompt={state.startPrompt}
            uiMode={state.uiMode}
            mcpEnabled={state.mcpEnabled}
            onPromptChange={(v) => setState((prev) => ({ ...prev, startPrompt: v }))}
            onUiModeChange={(m) => setState((prev) => ({ ...prev, uiMode: m }))}
            onMcpToggle={(e) => setState((prev) => ({ ...prev, mcpEnabled: e }))}
          />
        )}
      </div>

      {/* 네비게이션 버튼 */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <Button
          variant="outline"
          onClick={() => {
            if (step === 0) navigate('/')
            else setStep((prev) => (prev - 1) as StepIndex)
          }}
          className="gap-1.5"
        >
          <ChevronLeft size={15} />
          {step === 0 ? '취소' : '이전'}
        </Button>

        {step < 2 ? (
          <Button
            onClick={() => setStep((prev) => (prev + 1) as StepIndex)}
            disabled={!canNext}
            className="gap-1.5"
          >
            다음
            <ChevronRight size={15} />
          </Button>
        ) : (
          <Button onClick={handleCreate} className="gap-1.5">
            <Check size={15} />
            워크스페이스 만들기
          </Button>
        )}
      </div>
    </div>
  )
}
