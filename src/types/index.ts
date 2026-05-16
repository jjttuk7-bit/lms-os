export type AgentType = 'claude-code'

export type UIMode = 'terminal' | 'chat'

export type WorkspaceStatus =
  | 'idle' | 'starting' | 'running' | 'paused' | 'stopped' | 'error'

export type PresetCategory =
  | 'nextjs-saas' | 'fastapi' | 'rust-cli'
  | 'react-component' | 'devops' | 'custom'

export type HarnessCategory =
  | 'general' | 'backend' | 'frontend' | 'infra' | 'custom'

export type GateStatus = 'pending' | 'running' | 'passed' | 'failed'

export interface Preset {
  id: string
  name: string
  category: PresetCategory
  description: string
  cpu: number
  ram: number
  disk: number
  gpu?: number
  tags: string[]
  isCustom?: boolean
}

export interface Harness {
  id: string
  name: string
  version: string
  category: HarnessCategory
  description: string
  claudeMd: string
  settingsJson: Record<string, unknown>
  hooksJson?: Record<string, unknown>
}

export interface Skill {
  id: string
  name: string
  command: string
  description: string
  content: string
  isBuiltIn: boolean
}

export interface MCPServer {
  id: string
  name: string
  url?: string
  command?: string
  args?: string[]
  env?: Record<string, string>
  isEnabled: boolean
}

export interface Workspace {
  id: string
  userId: string
  name: string
  presetId: string
  harnessId: string
  skillIds: string[]
  mcpServerIds: string[]
  uiMode: UIMode
  status: WorkspaceStatus
  startPrompt?: string
  sandboxId?: string
  snapshotUrl?: string
  createdAt: string
  updatedAt: string
}

export interface VerificationGate {
  id: number
  name: string
  command: string
  status: GateStatus
  output?: string
  failAction: 'auto-fix' | 'report' | 'revert'
}

export interface DebugSession {
  id: string
  workspaceId: string
  errorMessage: string
  hypotheses: Hypothesis[]
  resolvedAt?: string
}

export interface Hypothesis {
  rank: number
  description: string
  probability: number
  evidence: string
  tested: boolean
  result?: 'confirmed' | 'rejected'
}

export type HookEvent = 'PreToolUse' | 'PostToolUse' | 'Stop' | 'Notification'

export interface HookEntry {
  id: string
  name: string
  event: HookEvent
  matcher?: string
  command: string
  isEnabled: boolean
  isPreset: boolean
}
