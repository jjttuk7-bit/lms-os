import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AuthGuard } from '@/components/layout/AuthGuard'
import { LoginPage } from '@/pages/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { NewWorkspacePage } from '@/pages/NewWorkspacePage'
import { WorkspacePage } from '@/pages/WorkspacePage'
import { HarnessLibraryPage } from '@/pages/HarnessLibraryPage'
import { SkillLibraryPage } from '@/pages/SkillLibraryPage'
import { MCPHubPage } from '@/pages/MCPHubPage'
import { SettingsPage } from '@/pages/SettingsPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <AuthGuard>
              <AppShell />
            </AuthGuard>
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/workspace/new" element={<NewWorkspacePage />} />
          <Route path="/workspace/:id" element={<WorkspacePage />} />
          <Route path="/harness" element={<HarnessLibraryPage />} />
          <Route path="/skill" element={<SkillLibraryPage />} />
          <Route path="/mcp" element={<MCPHubPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
