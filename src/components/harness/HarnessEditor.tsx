import { useState, useEffect } from 'react'
import { SlidePanel } from '@/components/ui/slide-panel'
import { Button } from '@/components/ui/button'
import { Save } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Harness, HarnessCategory } from '@/types'

const CATEGORIES: HarnessCategory[] = ['general', 'backend', 'frontend', 'infra', 'custom']

const TABS = ['기본 정보', 'CLAUDE.md', 'settings.json'] as const
type Tab = (typeof TABS)[number]

interface HarnessEditorProps {
  harness: Harness | null
  open: boolean
  onClose: () => void
  onSave: (harness: Harness) => void
}

function emptyHarness(): Harness {
  return {
    id: `h-${Date.now()}`,
    name: '',
    version: '1.0.0',
    category: 'general',
    description: '',
    claudeMd: '# My Harness\n\n여기에 Claude Code 지시사항을 작성하세요.',
    settingsJson: {},
  }
}

function tryParseJson(raw: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(raw)
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) return parsed
    return null
  } catch {
    return null
  }
}

export function HarnessEditor({ harness, open, onClose, onSave }: HarnessEditorProps) {
  const [tab, setTab] = useState<Tab>('기본 정보')
  const [draft, setDraft] = useState<Harness>(emptyHarness())
  const [settingsRaw, setSettingsRaw] = useState('{}')
  const [jsonError, setJsonError] = useState(false)

  useEffect(() => {
    if (open) {
      const base = harness ?? emptyHarness()
      setDraft(base)
      setSettingsRaw(JSON.stringify(base.settingsJson, null, 2))
      setJsonError(false)
      setTab('기본 정보')
    }
  }, [open, harness])

  const handleSettingsChange = (raw: string) => {
    setSettingsRaw(raw)
    const parsed = tryParseJson(raw)
    setJsonError(parsed === null && raw.trim() !== '')
  }

  const handleSave = () => {
    const parsed = tryParseJson(settingsRaw)
    onSave({ ...draft, settingsJson: parsed ?? {} })
    onClose()
  }

  const isValid = draft.name.trim() !== '' && !jsonError

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={harness ? `편집 — ${harness.name}` : '새 하네스'}
      width="w-[680px]"
    >
      <div className="flex flex-col h-full">
        {/* 탭 바 */}
        <div className="flex border-b border-border px-5 shrink-0">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
                tab === t
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* 탭 콘텐츠 */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === '기본 정보' && (
            <BasicInfoTab draft={draft} onChange={setDraft} />
          )}
          {tab === 'CLAUDE.md' && (
            <CodeEditorTab
              label="CLAUDE.md"
              hint="Claude Code가 세션 시작 시 자동으로 읽는 지시사항 파일입니다."
              value={draft.claudeMd}
              onChange={(v) => setDraft((d) => ({ ...d, claudeMd: v }))}
              language="markdown"
            />
          )}
          {tab === 'settings.json' && (
            <CodeEditorTab
              label="settings.json"
              hint=".claude/settings.json 에 주입되는 Claude Code 설정입니다."
              value={settingsRaw}
              onChange={handleSettingsChange}
              language="json"
              error={jsonError ? 'JSON 형식이 올바르지 않습니다.' : undefined}
            />
          )}
        </div>

        {/* 하단 액션 */}
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border shrink-0">
          <Button variant="outline" onClick={onClose}>취소</Button>
          <Button onClick={handleSave} disabled={!isValid} className="gap-2">
            <Save size={14} />
            저장
          </Button>
        </div>
      </div>
    </SlidePanel>
  )
}

function BasicInfoTab({
  draft,
  onChange,
}: {
  draft: Harness
  onChange: (h: Harness) => void
}) {
  return (
    <div className="space-y-4">
      <Field label="이름" required>
        <input
          type="text"
          value={draft.name}
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
          placeholder="My Harness"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>

      <Field label="버전">
        <input
          type="text"
          value={draft.version}
          onChange={(e) => onChange({ ...draft, version: e.target.value })}
          placeholder="1.0.0"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>

      <Field label="카테고리">
        <select
          value={draft.category}
          onChange={(e) => onChange({ ...draft, category: e.target.value as HarnessCategory })}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Field>

      <Field label="설명">
        <textarea
          value={draft.description}
          onChange={(e) => onChange({ ...draft, description: e.target.value })}
          placeholder="하네스에 대한 간단한 설명을 입력하세요."
          rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </Field>
    </div>
  )
}

function CodeEditorTab({
  label,
  hint,
  value,
  onChange,
  language,
  error,
}: {
  label: string
  hint: string
  value: string
  onChange: (v: string) => void
  language: 'markdown' | 'json'
  error?: string
}) {
  return (
    <div className="space-y-2 h-full">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className={cn(
          'w-full rounded-md border bg-[#0d1117] text-[#e6edf3] px-4 py-3',
          'font-mono text-xs leading-relaxed resize-none outline-none',
          'focus:ring-2 focus:ring-ring',
          error ? 'border-destructive' : 'border-input',
          language === 'json' ? 'min-h-[420px]' : 'min-h-[480px]',
        )}
        style={{ tabSize: 2 }}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>
      {children}
    </div>
  )
}
