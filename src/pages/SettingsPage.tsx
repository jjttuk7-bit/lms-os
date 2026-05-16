import { useState } from 'react'
import { Plus, Sun, Moon, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { HookCard } from '@/components/hook/HookCard'
import { HookEditor } from '@/components/hook/HookEditor'
import { useTheme } from '@/hooks/useTheme'
import { DEFAULT_HOOKS } from '@/constants/defaultHooks'
import { cn } from '@/lib/utils'
import type { HookEntry, HookEvent } from '@/types'

const SECTIONS = ['일반', 'Hook Builder', 'JSON 미리보기'] as const
type Section = (typeof SECTIONS)[number]

const HOOK_EVENTS: HookEvent[] = ['PreToolUse', 'PostToolUse', 'Stop', 'Notification']

const EVENT_DESC: Record<HookEvent, string> = {
  PreToolUse:   '도구 호출 직전',
  PostToolUse:  '도구 호출 직후',
  Stop:         '응답 종료 시',
  Notification: '알림 메시지 감지',
}

function buildHooksJson(hooks: HookEntry[]): Record<string, unknown> {
  const enabled = hooks.filter((h) => h.isEnabled)
  if (enabled.length === 0) return {}

  const result: Record<string, unknown[]> = {}
  for (const ev of HOOK_EVENTS) {
    const group = enabled.filter((h) => h.event === ev)
    if (group.length === 0) continue
    result[ev] = group.map((h) => ({
      ...(h.matcher ? { matcher: h.matcher } : {}),
      hooks: [{ type: 'command', command: h.command }],
    }))
  }
  return result
}

export function SettingsPage() {
  const [section, setSection] = useState<Section>('일반')
  const [hooks, setHooks] = useState<HookEntry[]>(DEFAULT_HOOKS)
  const [editing, setEditing] = useState<HookEntry | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const { theme, toggle } = useTheme()

  const openNew = () => { setEditing(null); setEditorOpen(true) }
  const openEdit = (h: HookEntry) => { setEditing(h); setEditorOpen(true) }

  const handleSave = (saved: HookEntry) => {
    setHooks((prev) => {
      const idx = prev.findIndex((h) => h.id === saved.id)
      return idx >= 0 ? prev.map((h, i) => (i === idx ? saved : h)) : [...prev, saved]
    })
  }

  const handleToggle = (id: string) =>
    setHooks((prev) => prev.map((h) => (h.id === id ? { ...h, isEnabled: !h.isEnabled } : h)))

  const handleDelete = (id: string) =>
    setHooks((prev) => prev.filter((h) => h.id !== id))

  const enabledCount = hooks.filter((h) => h.isEnabled).length

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">설정</h1>
        <p className="text-muted-foreground text-sm mt-1">전역 설정 및 Hook Builder</p>
      </div>

      {/* 탭 */}
      <div className="flex border-b border-border">
        {SECTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setSection(s)}
            className={cn(
              'px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors',
              section === s
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {s}
            {s === 'Hook Builder' && enabledCount > 0 && (
              <span className="ml-1.5 text-xs bg-primary/15 text-primary px-1.5 py-0.5 rounded-full">
                {enabledCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 일반 */}
      {section === '일반' && (
        <div className="space-y-4 max-w-lg">
          <SettingRow
            label="테마"
            description="UI 색상 모드를 설정합니다."
          >
            <button
              onClick={toggle}
              className="flex items-center gap-2 px-3 py-2 rounded-md border border-input bg-background text-sm hover:bg-accent transition-colors"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              {theme === 'dark' ? '라이트 모드로' : '다크 모드로'}
            </button>
          </SettingRow>

          <SettingRow
            label="계정"
            description="Supabase 인증 연동 — Phase 2에서 구현됩니다."
          >
            <Button variant="outline" size="sm" disabled>계정 연결</Button>
          </SettingRow>

          <SettingRow
            label="앱 버전"
            description="현재 빌드 버전"
          >
            <span className="text-sm text-muted-foreground font-mono">v0.1.0-alpha</span>
          </SettingRow>
        </div>
      )}

      {/* Hook Builder */}
      {section === 'Hook Builder' && (
        <HookBuilderSection
          hooks={hooks}
          onNew={openNew}
          onEdit={openEdit}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      )}

      {/* JSON 미리보기 */}
      {section === 'JSON 미리보기' && (
        <JsonPreviewSection hooks={hooks} />
      )}

      <HookEditor
        hook={editing}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}

/* ── Hook Builder 섹션 ── */
function HookBuilderSection({
  hooks,
  onNew,
  onEdit,
  onToggle,
  onDelete,
}: {
  hooks: HookEntry[]
  onNew: () => void
  onEdit: (h: HookEntry) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}) {
  const enabledCount = hooks.filter((h) => h.isEnabled).length

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          활성화된 훅은 세션 시작 시 <code className="bg-muted px-1 rounded">.claude/settings.json</code>에 자동 주입됩니다.
          현재 <span className="font-medium text-foreground">{enabledCount}개</span> 활성.
        </p>
        <Button onClick={onNew} size="sm" className="gap-2 shrink-0">
          <Plus size={14} />
          새 훅
        </Button>
      </div>

      {/* 이벤트별 그룹 */}
      {HOOK_EVENTS.map((ev) => {
        const group = hooks.filter((h) => h.event === ev)
        if (group.length === 0) return null
        return (
          <section key={ev} className="space-y-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-medium">{ev}</h2>
              <span className="text-xs text-muted-foreground">{EVENT_DESC[ev]}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {group.map((h) => (
                <HookCard
                  key={h.id}
                  hook={h}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </section>
        )
      })}

      {/* 커스텀 추가 유도 */}
      <div
        onClick={onNew}
        className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground text-sm cursor-pointer hover:border-primary/40 hover:text-foreground transition-colors"
      >
        <Plus size={16} className="mx-auto mb-2 opacity-50" />
        커스텀 훅 추가
      </div>
    </div>
  )
}

/* ── JSON 미리보기 섹션 ── */
function JsonPreviewSection({ hooks }: { hooks: HookEntry[] }) {
  const [copied, setCopied] = useState(false)
  const hooksJson = buildHooksJson(hooks)
  const json = JSON.stringify({ hooks: hooksJson }, null, 2)
  const isEmpty = Object.keys(hooksJson).length === 0

  const handleCopy = () => {
    navigator.clipboard.writeText(json)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">settings.json — hooks 섹션</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            활성화된 훅 {hooks.filter((h) => h.isEnabled).length}개 기준으로 생성된 설정입니다.
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={handleCopy}
          className="gap-2 shrink-0"
          disabled={isEmpty}
        >
          {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
          {copied ? '복사됨' : '복사'}
        </Button>
      </div>

      {isEmpty ? (
        <div className="rounded-md border border-dashed border-border p-10 text-center text-muted-foreground text-sm">
          활성화된 훅이 없습니다. Hook Builder 탭에서 훅을 활성화하세요.
        </div>
      ) : (
        <pre className="rounded-md border border-input bg-[#0d1117] text-[#e6edf3] p-4 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
          {json}
        </pre>
      )}
    </div>
  )
}

/* ── 공용 설정 행 ── */
function SettingRow({
  label,
  description,
  children,
}: {
  label: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border last:border-0">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
      {children}
    </div>
  )
}
