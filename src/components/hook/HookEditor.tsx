import { useState, useEffect } from 'react'
import { SlidePanel } from '@/components/ui/slide-panel'
import { Button } from '@/components/ui/button'
import { Save } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HookEntry, HookEvent } from '@/types'

const HOOK_EVENTS: HookEvent[] = ['PreToolUse', 'PostToolUse', 'Stop', 'Notification']

const EVENT_DESC: Record<HookEvent, string> = {
  PreToolUse:   '도구 호출 직전 실행. 위험한 명령 차단, 사전 검사에 사용.',
  PostToolUse:  '도구 호출 직후 실행. 자동 lint/format, 파일 후처리에 사용.',
  Stop:         'Claude 응답 완전 종료 시 실행. 테스트·빌드 체크에 사용.',
  Notification: 'Claude 알림 메시지에 반응. 에러 감지·알림 전송에 사용.',
}

const MATCHER_HINT: Record<HookEvent, string> = {
  PreToolUse:   '예: Bash · Edit|Write · .*',
  PostToolUse:  '예: Edit|Write · Read · .*',
  Stop:         '(Stop 이벤트는 매처가 필요 없습니다)',
  Notification: '예: error|Error|failed · ❌ · .*',
}

function emptyHook(): HookEntry {
  return {
    id: `hook-${Date.now()}`,
    name: '',
    event: 'PostToolUse',
    matcher: 'Edit|Write',
    command: '',
    isEnabled: true,
    isPreset: false,
  }
}

interface HookEditorProps {
  hook: HookEntry | null
  open: boolean
  onClose: () => void
  onSave: (hook: HookEntry) => void
}

export function HookEditor({ hook, open, onClose, onSave }: HookEditorProps) {
  const [draft, setDraft] = useState<HookEntry>(emptyHook())

  useEffect(() => {
    if (open) {
      setDraft(hook ? { ...hook, isPreset: false, id: hook.isPreset ? `hook-${Date.now()}` : hook.id } : emptyHook())
    }
  }, [open, hook])

  const handleEventChange = (event: HookEvent) => {
    setDraft((d) => ({
      ...d,
      event,
      matcher: event === 'Stop' ? undefined : d.matcher ?? 'Edit|Write',
    }))
  }

  const isValid = draft.name.trim() !== '' && draft.command.trim() !== ''

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={hook?.isPreset ? `복사 — ${hook.name}` : hook ? `편집 — ${hook.name}` : '새 훅'}
      width="w-[600px]"
    >
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* 이름 */}
          <Field label="이름" required>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              placeholder="Auto Lint"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          {/* 이벤트 선택 */}
          <Field label="이벤트" required>
            <div className="grid grid-cols-2 gap-2">
              {HOOK_EVENTS.map((ev) => (
                <button
                  key={ev}
                  onClick={() => handleEventChange(ev)}
                  className={cn(
                    'flex flex-col items-start px-3 py-2.5 rounded-md border text-left transition-colors',
                    draft.event === ev
                      ? 'border-primary bg-primary/5'
                      : 'border-input hover:border-primary/50',
                  )}
                >
                  <span className="text-sm font-medium">{ev}</span>
                  <span className="text-xs text-muted-foreground mt-0.5 leading-snug line-clamp-2">
                    {EVENT_DESC[ev]}
                  </span>
                </button>
              ))}
            </div>
          </Field>

          {/* 매처 */}
          {draft.event !== 'Stop' && (
            <Field
              label="매처 (Matcher)"
              hint={`정규식 패턴. 비워두면 항상 실행됩니다. ${MATCHER_HINT[draft.event]}`}
            >
              <input
                type="text"
                value={draft.matcher ?? ''}
                onChange={(e) => setDraft((d) => ({ ...d, matcher: e.target.value || undefined }))}
                placeholder={draft.event === 'Notification' ? 'error|Error|failed' : 'Edit|Write'}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
          )}

          {/* 커맨드 */}
          <Field
            label="커맨드" required
            hint="실행할 셸 명령어. $FILE은 수정된 파일 경로로 자동 치환됩니다."
          >
            <textarea
              value={draft.command}
              onChange={(e) => setDraft((d) => ({ ...d, command: e.target.value }))}
              spellCheck={false}
              placeholder="npx eslint --fix $FILE 2>&1 | tail -5"
              rows={4}
              className="w-full rounded-md border border-input bg-[#0d1117] text-[#e6edf3] px-3 py-2.5 text-xs font-mono leading-relaxed resize-none outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          {/* 가이드 */}
          <div className="rounded-md bg-muted/50 border border-border p-3 space-y-2">
            <p className="text-xs font-medium text-muted-foreground">작성 원칙</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li className="flex gap-1.5"><span className="text-green-500">✓</span> 5초 이내로 빠르게 실행</li>
              <li className="flex gap-1.5"><span className="text-green-500">✓</span> 실패해도 Claude를 막지 않음 (<code className="bg-muted px-1 rounded">|| true</code> 패턴)</li>
              <li className="flex gap-1.5"><span className="text-green-500">✓</span> 출력은 <code className="bg-muted px-1 rounded">tail -N</code>으로 제한</li>
              <li className="flex gap-1.5"><span className="text-red-500">✗</span> 네트워크 요청 포함 훅 (느림)</li>
              <li className="flex gap-1.5"><span className="text-red-500">✗</span> 사용자 입력 대기 (블로킹)</li>
            </ul>
          </div>

          {/* 활성화 토글 */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">활성화</p>
              <p className="text-xs text-muted-foreground mt-0.5">비활성 훅은 settings.json에 포함되지 않습니다.</p>
            </div>
            <button
              onClick={() => setDraft((d) => ({ ...d, isEnabled: !d.isEnabled }))}
              className={`relative inline-flex h-5 w-9 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${
                draft.isEnabled ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                  draft.isEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border shrink-0">
          <Button variant="outline" onClick={onClose}>취소</Button>
          <Button onClick={() => { onSave(draft); onClose() }} disabled={!isValid} className="gap-2">
            <Save size={14} />
            {hook?.isPreset ? '복사본 저장' : '저장'}
          </Button>
        </div>
      </div>
    </SlidePanel>
  )
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div>
        <label className="text-sm font-medium">
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </label>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      {children}
    </div>
  )
}
