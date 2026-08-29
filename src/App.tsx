import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { DashboardLayout } from "@/components/dashboard-layout"
import { AuthLayout } from "@/components/auth-layout"
import { SettingsLayout } from "@/components/settings-layout"
import { AuthGuard, GuestGuard } from "@/components/auth-guard"
import { DashboardPage } from "@/pages/dashboard"
import { UsersPage } from "@/pages/users"
import { RolesPage } from "@/pages/roles"
import { ProjectsPage } from "@/pages/projects"
import { StrategicAlignmentsPage } from "@/pages/strategic-alignments"
import { ProjectResourcesPage } from "@/pages/project-resources"
import { AuthLoginPage } from "@/pages/auth/login"
import { SettingsProfilePage } from "@/pages/settings/profile"
import { SettingsAppearancePage } from "@/pages/settings/appearance"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestGuard />}>
          <Route element={<AuthLayout />}>
            <Route path="auth/login" element={<AuthLoginPage />} />
          </Route>
        </Route>

        <Route element={<AuthGuard />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="roles" element={<RolesPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route
              path="strategic-alignments"
              element={<StrategicAlignmentsPage />}
            />
            <Route
              path="project-resources"
              element={<ProjectResourcesPage />}
            />
            <Route path="settings" element={<SettingsLayout />}>
              <Route index element={<SettingsProfilePage />} />
              <Route path="appearance" element={<SettingsAppearancePage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
