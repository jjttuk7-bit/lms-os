import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Terminal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'

type AuthMode = 'login' | 'signup'

export function LoginPage() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setError('')
    setInfo('')
    if (!email || !password) { setError('이메일과 비밀번호를 입력하세요.'); return }
    setLoading(true)

    if (mode === 'login') {
      const { error: e } = await signIn(email, password)
      if (e) { setError(e.message); setLoading(false); return }
      navigate('/')
    } else {
      const { error: e } = await signUp(email, password)
      if (e) { setError(e.message); setLoading(false); return }
      setInfo('확인 이메일을 발송했습니다. 이메일을 확인하세요.')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        {/* 로고 */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <Terminal size={22} className="text-primary" />
            <span className="text-xl font-bold tracking-tight">LMS OS</span>
          </div>
          <p className="text-sm text-muted-foreground">Claude Code 기반 개인 개발 OS</p>
        </div>

        {/* 폼 */}
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <h2 className="text-sm font-semibold text-center">
            {mode === 'login' ? '로그인' : '회원가입'}
          </h2>

          <div className="space-y-3">
            <input
              type="email"
              placeholder="이메일"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              type="password"
              placeholder="비밀번호 (8자 이상)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}
          {info && <p className="text-xs text-green-600 dark:text-green-400">{info}</p>}

          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading ? '처리 중...' : mode === 'login' ? '로그인' : '회원가입'}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            {mode === 'login' ? '계정이 없으신가요?' : '이미 계정이 있으신가요?'}
            {' '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setInfo('') }}
              className="text-primary hover:underline"
            >
              {mode === 'login' ? '회원가입' : '로그인'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
