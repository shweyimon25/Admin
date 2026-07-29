import { useMemo } from "react"
import { useLocation } from "react-router-dom"
import { getBreadcrumbs } from "@/lib/breadcrumbs"

export function useBreadcrumbs() {
  const { pathname } = useLocation()

  return useMemo(() => getBreadcrumbs(pathname), [pathname])
}
