import { Pencil, Trash2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import type { MCPServer } from '@/types'

const SERVER_ICONS: Record<string, string> = {
  'mcp-github': 'GH',
  'mcp-supabase': 'SB',
  'mcp-filesystem': 'FS',
  'mcp-playwright': 'PW',
  'mcp-sentry': 'SN',
  'mcp-slack': 'SK',
}

function hasEmptyEnv(server: MCPServer): boolean {
  if (!server.env) return false
  return Object.values(server.env).some((v) => !v)
}

interface MCPServerCardProps {
  server: MCPServer
  onToggle: (id: string) => void
  onEdit: (server: MCPServer) => void
  onDelete: (id: string) => void
}

export function MCPServerCard({ server, onToggle, onEdit, onDelete }: MCPServerCardProps) {
  const icon = SERVER_ICONS[server.id] ?? server.name.slice(0, 2).toUpperCase()
  const needsConfig = hasEmptyEnv(server)
  const command = [server.command, ...(server.args ?? [])].join(' ')

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start gap-3">
          {/* 아이콘 */}
          <div className="flex items-center justify-center w-9 h-9 rounded-md bg-muted text-muted-foreground text-xs font-bold shrink-0">
            {icon}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-sm">{server.name}</p>
              {needsConfig && (
                <AlertCircle size={13} className="text-yellow-500 shrink-0" aria-label="설정 필요" />
              )}
            </div>
            <code className="text-xs text-muted-foreground truncate block mt-0.5" title={command}>
              {command.length > 42 ? `${command.slice(0, 42)}…` : command}
            </code>
          </div>

          {/* 토글 */}
          <Toggle enabled={server.isEnabled} disabled={needsConfig && !server.isEnabled} onToggle={() => onToggle(server.id)} />
        </div>
      </CardHeader>

      <CardContent className="pb-2 flex-1">
        {server.env && Object.keys(server.env).length > 0 && (
          <div className="space-y-1">
            {Object.entries(server.env).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between gap-2">
                <code className="text-xs text-muted-foreground">{key}</code>
                {value ? (
                  <Badge variant="secondary" className="text-xs">설정됨</Badge>
                ) : (
                  <Badge variant="outline" className="text-xs text-yellow-600 dark:text-yellow-400 border-yellow-500/40">필요</Badge>
                )}
              </div>
            ))}
          </div>
        )}
        {(!server.env || Object.keys(server.env).length === 0) && (
          <p className="text-xs text-muted-foreground">환경 변수 없음</p>
        )}
      </CardContent>

      <CardFooter className="gap-2 pt-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-1.5"
          onClick={() => onEdit(server)}
        >
          <Pencil size={13} />
          편집
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onDelete(server.id)}
          className="text-destructive border-destructive/40 hover:bg-destructive/10"
          aria-label="삭제"
        >
          <Trash2 size={13} />
        </Button>
      </CardFooter>
    </Card>
  )
}

function Toggle({
  enabled,
  disabled,
  onToggle,
}: {
  enabled: boolean
  disabled: boolean
  onToggle: () => void
}) {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      title={disabled ? '환경 변수를 먼저 설정하세요' : enabled ? '비활성화' : '활성화'}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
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
