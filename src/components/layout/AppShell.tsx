import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'

export function AppShell() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 ml-[var(--sidebar-width)] min-h-screen overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
