import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Wrench,
  Plug,
  Settings,
  Terminal,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'

interface NavItem {
  to: string
  label: string
  icon: React.ReactNode
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: '대시보드', icon: <LayoutDashboard size={18} /> },
  { to: '/harness', label: '하네스', icon: <Package size={18} /> },
  { to: '/skill', label: '스킬', icon: <Wrench size={18} /> },
  { to: '/mcp', label: 'MCP Hub', icon: <Plug size={18} /> },
  { to: '/settings', label: '설정', icon: <Settings size={18} /> },
]

export function Sidebar() {
  const { theme, toggle } = useTheme()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-[var(--sidebar-width)] border-r border-border bg-background flex flex-col z-30">
      <div className="flex items-center gap-2 px-4 py-4 border-b border-border">
        <Terminal size={20} className="text-primary" />
        <span className="font-semibold text-sm tracking-tight">LMS OS</span>
      </div>

      <nav className="flex-1 px-2 py-3 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            title={item.label}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors group',
                isActive
                  ? 'bg-accent text-accent-foreground font-medium'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-border space-y-1">
        {user && (
          <p className="text-xs text-muted-foreground px-3 truncate" title={user.email}>
            {user.email}
          </p>
        )}
        <button
          onClick={toggle}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          <span>{theme === 'dark' ? '라이트 모드' : '다크 모드'}</span>
        </button>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut size={18} />
          <span>로그아웃</span>
        </button>
        <p className="text-xs text-muted-foreground px-3">v0.1.0-alpha</p>
      </div>
    </aside>
  )
}
