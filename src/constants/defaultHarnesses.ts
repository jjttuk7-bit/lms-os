import type { Harness } from '@/types'

export const DEFAULT_HARNESSES: Harness[] = [
  {
    id: 'h-general',
    name: 'General',
    version: '1.0.0',
    category: 'general',
    description: '범용 Claude Code 설정. 디버깅·검증 게이트 포함.',
    claudeMd: '# General Harness\n\n기본 Claude Code 설정입니다.',
    settingsJson: {},
  },
  {
    id: 'h-frontend',
    name: 'Frontend',
    version: '1.0.0',
    category: 'frontend',
    description: 'React + TypeScript 프론트엔드 개발 특화 설정.',
    claudeMd: '# Frontend Harness\n\nReact + TypeScript 전용 설정.',
    settingsJson: {},
  },
  {
    id: 'h-backend',
    name: 'Backend',
    version: '1.0.0',
    category: 'backend',
    description: 'Python / Go 백엔드 API 개발 특화 설정.',
    claudeMd: '# Backend Harness\n\nAPI 서버 개발 전용 설정.',
    settingsJson: {},
  },
]
