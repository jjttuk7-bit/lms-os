import type { MCPServer } from '@/types'

export const DEFAULT_MCP_SERVERS: MCPServer[] = [
  {
    id: 'mcp-github',
    name: 'GitHub',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-github'],
    env: { GITHUB_PERSONAL_ACCESS_TOKEN: '' },
    isEnabled: false,
  },
  {
    id: 'mcp-supabase',
    name: 'Supabase',
    command: 'npx',
    args: ['-y', '@supabase/mcp-server-supabase@latest'],
    env: { SUPABASE_ACCESS_TOKEN: '' },
    isEnabled: false,
  },
  {
    id: 'mcp-filesystem',
    name: 'Filesystem',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-filesystem', '/workspace'],
    isEnabled: false,
  },
  {
    id: 'mcp-playwright',
    name: 'Browser (Playwright)',
    command: 'npx',
    args: ['@playwright/mcp@latest'],
    isEnabled: false,
  },
  {
    id: 'mcp-sentry',
    name: 'Sentry',
    command: 'uvx',
    args: ['mcp-server-sentry'],
    env: {
      SENTRY_AUTH_TOKEN: '',
      SENTRY_ORGANIZATION_SLUG: '',
      SENTRY_PROJECT_SLUG: '',
    },
    isEnabled: false,
  },
  {
    id: 'mcp-slack',
    name: 'Slack',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-slack'],
    env: {
      SLACK_BOT_TOKEN: '',
      SLACK_TEAM_ID: '',
    },
    isEnabled: false,
  },
]
