import type { Skill } from '@/types'

export const DEFAULT_SKILLS: Skill[] = [
  {
    id: 's-review',
    name: 'review',
    command: '/review',
    description: 'PR 코드 리뷰. 변경사항 분석 및 개선 제안.',
    content: '# /review\n\nPR 변경사항을 분석하고 코드 리뷰를 수행합니다.',
    isBuiltIn: true,
  },
  {
    id: 's-debug',
    name: 'debug',
    command: '/debug',
    description: '탐정형 디버깅. 에러 원인 분석 및 가설 검증.',
    content: '# /debug\n\n에러를 탐정처럼 분석합니다.',
    isBuiltIn: true,
  },
  {
    id: 's-test',
    name: 'test',
    command: '/test',
    description: '테스트 자동 생성. 유닛·통합 테스트 커버리지 확보.',
    content: '# /test\n\n테스트 코드를 자동 생성합니다.',
    isBuiltIn: true,
  },
  {
    id: 's-refactor',
    name: 'refactor',
    command: '/refactor',
    description: '코드 리팩터링. 품질·가독성·성능 개선.',
    content: '# /refactor\n\n코드를 리팩터링합니다.',
    isBuiltIn: true,
  },
  {
    id: 's-deploy',
    name: 'deploy',
    command: '/deploy',
    description: '배포 파이프라인 실행. Gate 1~5 순서 검증 후 배포.',
    content: '# /deploy\n\n배포 게이트를 순서대로 실행합니다.',
    isBuiltIn: true,
  },
]
