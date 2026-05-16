import type { UIMode } from '@/types'

interface AgentConfigProps {
  startPrompt: string
  uiMode: UIMode
  mcpEnabled: boolean
  onPromptChange: (value: string) => void
  onUiModeChange: (mode: UIMode) => void
  onMcpToggle: (enabled: boolean) => void
}

export function AgentConfig({
  startPrompt,
  uiMode,
  mcpEnabled,
  onPromptChange,
  onUiModeChange,
  onMcpToggle,
}: AgentConfigProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold">에이전트 설정</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Claude Code 시작 옵션을 구성하세요.</p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">시작 프롬프트 (선택)</label>
        <textarea
          value={startPrompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="워크스페이스 시작 시 Claude에게 전달할 첫 메시지를 입력하세요."
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">UI 모드</p>
        <div className="flex gap-2">
          {(['terminal', 'chat'] as UIMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUiModeChange(mode)}
              className={`flex-1 py-2 px-4 rounded-md border text-sm font-medium transition-colors ${
                uiMode === mode
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:bg-accent'
              }`}
            >
              {mode === 'terminal' ? '터미널' : '채팅'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between py-3 px-4 rounded-lg border border-border">
        <div>
          <p className="text-sm font-medium">MCP 서버 연결</p>
          <p className="text-xs text-muted-foreground mt-0.5">저장된 MCP 서버를 워크스페이스에 주입합니다.</p>
        </div>
        <button
          type="button"
          onClick={() => onMcpToggle(!mcpEnabled)}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
            mcpEnabled ? 'bg-primary' : 'bg-muted'
          }`}
          role="switch"
          aria-checked={mcpEnabled}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform ${
              mcpEnabled ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  )
}
