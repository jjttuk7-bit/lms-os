import { Pencil, Trash2, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import type { HookEntry, HookEvent } from '@/types'

const EVENT_COLOR: Record<HookEvent, string> = {
  PreToolUse:   'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
  PostToolUse:  'bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30',
  Stop:         'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
  Notification: 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border-yellow-500/30',
}

const EVENT_LABEL: Record<HookEvent, string> = {
  PreToolUse:   'Pre',
  PostToolUse:  'Post',
  Stop:         'Stop',
  Notification: 'Notify',
}

interface HookCardProps {
  hook: HookEntry
  onToggle: (id: string) => void
  onEdit: (hook: HookEntry) => void
  onDelete: (id: string) => void
}

export function HookCard({ hook, onToggle, onEdit, onDelete }: HookCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${EVENT_COLOR[hook.event]}`}>
                {EVENT_LABEL[hook.event]}
              </span>
              {hook.matcher && (
                <code className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  {hook.matcher}
                </code>
              )}
            </div>
            <p className="font-medium text-sm leading-tight">{hook.name}</p>
          </div>
          <Toggle enabled={hook.isEnabled} onToggle={() => onToggle(hook.id)} />
        </div>
      </CardHeader>

      <CardContent className="flex-1 pb-2">
        <code className="block text-xs text-muted-foreground bg-muted/60 rounded px-2 py-1.5 font-mono leading-relaxed truncate" title={hook.command}>
          {hook.command}
        </code>
      </CardContent>

      <CardFooter className="gap-2 pt-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-1.5"
          onClick={() => onEdit(hook)}
        >
          <Pencil size={13} />
          {hook.isPreset ? '복사 후 편집' : '편집'}
        </Button>
        {!hook.isPreset && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onDelete(hook.id)}
            className="text-destructive border-destructive/40 hover:bg-destructive/10"
            aria-label="삭제"
          >
            <Trash2 size={13} />
          </Button>
        )}
        {hook.isPreset && (
          <div className="flex items-center justify-center w-8 h-8 text-muted-foreground/40" title="내장 프리셋">
            <Lock size={13} />
          </div>
        )}
      </CardFooter>
    </Card>
  )
}

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${
        enabled ? 'bg-primary' : 'bg-muted'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
          enabled ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  )
}
