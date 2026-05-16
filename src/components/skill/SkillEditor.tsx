import { useState, useEffect } from 'react'
import { SlidePanel } from '@/components/ui/slide-panel'
import { Button } from '@/components/ui/button'
import { Save, Eye, Code } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Skill } from '@/types'

interface SkillEditorProps {
  skill: Skill | null
  open: boolean
  onClose: () => void
  onSave: (skill: Skill) => void
}

function emptySkill(): Skill {
  return {
    id: `s-${Date.now()}`,
    name: '',
    command: '/',
    description: '',
    content: '# /command\n\n여기에 슬래시 커맨드 지시사항을 작성하세요.\n\n## 사용법\n\n```\n/command [인자]\n```\n',
    isBuiltIn: false,
  }
}

export function SkillEditor({ skill, open, onClose, onSave }: SkillEditorProps) {
  const [draft, setDraft] = useState<Skill>(emptySkill())
  const [preview, setPreview] = useState(false)

  useEffect(() => {
    if (open) {
      setDraft(skill ?? emptySkill())
      setPreview(false)
    }
  }, [open, skill])

  const handleCommandChange = (raw: string) => {
    const clean = raw.startsWith('/') ? raw : `/${raw}`
    const name = clean.replace(/^\//, '').replace(/[^a-z0-9-_]/gi, '')
    setDraft((d) => ({ ...d, command: `/${name}`, name }))
  }

  const isValid = draft.name.trim() !== '' && draft.command !== '/'

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={skill ? `편집 — ${skill.command}` : '새 스킬'}
      width="w-[680px]"
    >
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* 기본 정보 */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="커맨드" required>
              <input
                type="text"
                value={draft.command}
                onChange={(e) => handleCommandChange(e.target.value)}
                placeholder="/my-skill"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono text-primary outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
            <Field label="표시 이름">
              <input
                type="text"
                value={draft.name}
                readOnly
                className="w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground outline-none cursor-not-allowed"
              />
            </Field>
          </div>

          <Field label="설명">
            <input
              type="text"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              placeholder="이 스킬이 하는 일을 한 줄로 설명하세요."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </Field>

          {/* 콘텐츠 에디터 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">콘텐츠 <span className="text-destructive">*</span></p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  .claude/commands/{draft.name || 'skill'}.md 에 저장되는 마크다운 파일입니다.
                </p>
              </div>
              <button
                onClick={() => setPreview((p) => !p)}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors',
                  preview
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-input text-muted-foreground hover:text-foreground',
                )}
              >
                {preview ? <Code size={12} /> : <Eye size={12} />}
                {preview ? '편집' : '미리보기'}
              </button>
            </div>

            {preview ? (
              <MarkdownPreview content={draft.content} />
            ) : (
              <textarea
                value={draft.content}
                onChange={(e) => setDraft((d) => ({ ...d, content: e.target.value }))}
                spellCheck={false}
                className="w-full min-h-[400px] rounded-md border border-input bg-[#0d1117] text-[#e6edf3] px-4 py-3 font-mono text-xs leading-relaxed resize-none outline-none focus:ring-2 focus:ring-ring"
                style={{ tabSize: 2 }}
              />
            )}
          </div>
        </div>

        {/* 하단 액션 */}
        <div className="flex items-center justify-between gap-2 px-5 py-4 border-t border-border shrink-0">
          <div className="text-xs text-muted-foreground">
            {draft.isBuiltIn && (
              <span className="text-yellow-600 dark:text-yellow-400">내장 스킬은 수정하면 복사본으로 저장됩니다.</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>취소</Button>
            <Button onClick={() => { onSave({ ...draft, isBuiltIn: false }); onClose() }} disabled={!isValid} className="gap-2">
              <Save size={14} />
              저장
            </Button>
          </div>
        </div>
      </div>
    </SlidePanel>
  )
}

function MarkdownPreview({ content }: { content: string }) {
  const lines = content.split('\n')

  return (
    <div className="min-h-[400px] rounded-md border border-input bg-background p-4 space-y-2 overflow-auto">
      {lines.map((line, i) => {
        if (line.startsWith('# ')) {
          return <h1 key={i} className="text-lg font-bold mt-4 first:mt-0">{line.slice(2)}</h1>
        }
        if (line.startsWith('## ')) {
          return <h2 key={i} className="text-base font-semibold mt-3">{line.slice(3)}</h2>
        }
        if (line.startsWith('### ')) {
          return <h3 key={i} className="text-sm font-semibold mt-2">{line.slice(4)}</h3>
        }
        if (line.startsWith('```')) {
          return <div key={i} className="font-mono text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">{line}</div>
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return <li key={i} className="text-sm ml-4 list-disc text-foreground/80">{line.slice(2)}</li>
        }
        if (line.trim() === '') {
          return <div key={i} className="h-2" />
        }
        return <p key={i} className="text-sm text-foreground/80">{line}</p>
      })}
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
