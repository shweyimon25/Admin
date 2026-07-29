import { Navigate, Outlet, useLocation } from "react-router-dom"
import { getToken } from "@/lib/cookie"

export function AuthGuard() {
  const location = useLocation()
  const isAuthenticated = !!getToken()

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />
  }

  return <Outlet />
}

export function GuestGuard() {
  const isAuthenticated = !!getToken()

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
