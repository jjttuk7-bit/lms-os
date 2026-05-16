import { useState, useEffect } from 'react'
import { SlidePanel } from '@/components/ui/slide-panel'
import { Button } from '@/components/ui/button'
import { Save, Plus, Trash2, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { MCPServer } from '@/types'

const TABS = ['기본 설정', '환경 변수'] as const
type Tab = (typeof TABS)[number]

interface MCPEditorProps {
  server: MCPServer | null
  open: boolean
  onClose: () => void
  onSave: (server: MCPServer) => void
}

function emptyServer(): MCPServer {
  return {
    id: `mcp-${Date.now()}`,
    name: '',
    command: 'npx',
    args: [],
    env: {},
    isEnabled: false,
  }
}

type EnvRow = { key: string; value: string; visible: boolean }

function envToRows(env: Record<string, string> | undefined): EnvRow[] {
  return Object.entries(env ?? {}).map(([key, value]) => ({ key, value, visible: false }))
}

function rowsToEnv(rows: EnvRow[]): Record<string, string> {
  return Object.fromEntries(rows.filter((r) => r.key.trim()).map((r) => [r.key.trim(), r.value]))
}

export function MCPEditor({ server, open, onClose, onSave }: MCPEditorProps) {
  const [tab, setTab] = useState<Tab>('기본 설정')
  const [draft, setDraft] = useState<MCPServer>(emptyServer())
  const [argsText, setArgsText] = useState('')
  const [envRows, setEnvRows] = useState<EnvRow[]>([])

  useEffect(() => {
    if (open) {
      const base = server ?? emptyServer()
      setDraft(base)
      setArgsText((base.args ?? []).join('\n'))
      setEnvRows(envToRows(base.env))
      setTab('기본 설정')
    }
  }, [open, server])

  const handleSave = () => {
    const args = argsText.split('\n').map((s) => s.trim()).filter(Boolean)
    const env = rowsToEnv(envRows)
    onSave({ ...draft, args, env: Object.keys(env).length > 0 ? env : undefined })
    onClose()
  }

  const addEnvRow = () => setEnvRows((prev) => [...prev, { key: '', value: '', visible: false }])

  const updateEnvRow = (i: number, patch: Partial<EnvRow>) =>
    setEnvRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)))

  const removeEnvRow = (i: number) => setEnvRows((prev) => prev.filter((_, idx) => idx !== i))

  const isValid = draft.name.trim() !== '' && (draft.command ?? '').trim() !== ''

  const hasEnvValues = envRows.some((r) => r.key.trim() && !r.value)

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={server ? `편집 — ${server.name}` : '새 MCP 서버'}
      width="w-[600px]"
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
              {t === '환경 변수' && envRows.length > 0 && (
                <span className={cn(
                  'ml-1.5 text-xs px-1.5 py-0.5 rounded-full',
                  hasEnvValues
                    ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                    : 'bg-green-500/20 text-green-600 dark:text-green-400',
                )}>
                  {envRows.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* 콘텐츠 */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === '기본 설정' && (
            <BasicTab
              draft={draft}
              argsText={argsText}
              onChange={setDraft}
              onArgsChange={setArgsText}
            />
          )}
          {tab === '환경 변수' && (
            <EnvTab
              rows={envRows}
              onAdd={addEnvRow}
              onUpdate={updateEnvRow}
              onRemove={removeEnvRow}
            />
          )}
        </div>

        {/* 하단 */}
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

function BasicTab({
  draft,
  argsText,
  onChange,
  onArgsChange,
}: {
  draft: MCPServer
  argsText: string
  onChange: (s: MCPServer) => void
  onArgsChange: (v: string) => void
}) {
  return (
    <div className="space-y-4">
      <Field label="이름" required>
        <input
          type="text"
          value={draft.name}
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
          placeholder="GitHub"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>

      <Field label="커맨드" required hint="MCP 서버를 실행할 명령어 (npx, uvx, node 등)">
        <input
          type="text"
          value={draft.command ?? ''}
          onChange={(e) => onChange({ ...draft, command: e.target.value })}
          placeholder="npx"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>

      <Field label="인수 (Args)" hint="한 줄에 하나씩 입력하세요.">
        <textarea
          value={argsText}
          onChange={(e) => onArgsChange(e.target.value)}
          spellCheck={false}
          placeholder={`-y\n@modelcontextprotocol/server-github`}
          rows={5}
          className="w-full rounded-md border border-input bg-[#0d1117] text-[#e6edf3] px-3 py-2 text-xs font-mono leading-relaxed resize-none outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>

      <Field label="URL" hint="HTTP 기반 MCP 서버의 경우에만 입력합니다.">
        <input
          type="text"
          value={draft.url ?? ''}
          onChange={(e) => onChange({ ...draft, url: e.target.value || undefined })}
          placeholder="https://mcp.example.com/sse"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-ring"
        />
      </Field>
    </div>
  )
}

function EnvTab({
  rows,
  onAdd,
  onUpdate,
  onRemove,
}: {
  rows: EnvRow[]
  onAdd: () => void
  onUpdate: (i: number, patch: Partial<EnvRow>) => void
  onRemove: (i: number) => void
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">환경 변수</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            API 키 등 시크릿 값은 세션 시작 시 컨테이너 환경변수로 주입됩니다.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={onAdd} className="gap-1.5 shrink-0">
          <Plus size={13} />
          추가
        </Button>
      </div>

      {rows.length === 0 ? (
        <div
          onClick={onAdd}
          className="rounded-md border border-dashed border-border p-8 text-center text-muted-foreground text-sm cursor-pointer hover:border-primary/40 hover:text-foreground transition-colors"
        >
          <Plus size={16} className="mx-auto mb-2 opacity-50" />
          환경 변수가 없습니다. 클릭하여 추가하세요.
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((row, i) => (
            <EnvRowItem
              key={i}
              row={row}
              onChange={(patch) => onUpdate(i, patch)}
              onRemove={() => onRemove(i)}
            />
          ))}
        </div>
      )}

      <div className="rounded-md bg-muted/50 border border-border p-3 space-y-1">
        <p className="text-xs font-medium text-muted-foreground">보안 안내</p>
        <p className="text-xs text-muted-foreground">
          값이 비어 있는 환경 변수는 세션 시작 전 사용자에게 입력을 요청합니다. 이 UI에 저장된 값은 Phase 2 이후 Supabase에 암호화 저장됩니다.
        </p>
      </div>
    </div>
  )
}

function EnvRowItem({
  row,
  onChange,
  onRemove,
}: {
  row: EnvRow
  onChange: (patch: Partial<EnvRow>) => void
  onRemove: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={row.key}
        onChange={(e) => onChange({ key: e.target.value })}
        placeholder="ENV_KEY"
        className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-xs font-mono outline-none focus:ring-2 focus:ring-ring"
      />
      <div className="flex items-center flex-1 gap-1">
        <input
          type={row.visible ? 'text' : 'password'}
          value={row.value}
          onChange={(e) => onChange({ value: e.target.value })}
          placeholder="값 입력..."
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-xs font-mono outline-none focus:ring-2 focus:ring-ring min-w-0"
        />
        <button
          onClick={() => onChange({ visible: !row.visible })}
          className="flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors shrink-0"
          aria-label={row.visible ? '숨기기' : '보기'}
        >
          {row.visible ? <EyeOff size={13} /> : <Eye size={13} />}
        </button>
      </div>
      <button
        onClick={onRemove}
        className="flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors shrink-0"
        aria-label="삭제"
      >
        <Trash2 size={13} />
      </button>
    </div>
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
