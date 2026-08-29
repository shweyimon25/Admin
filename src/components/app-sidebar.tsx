import { Link, useLocation } from "react-router-dom"
import {
  LayoutDashboard,
  Users,
  Shield,
  FolderKanban,
  Target,
  UsersRound,
  ChevronRight,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AppLogo } from "@/components/app-logo"
import { Separator } from "@/components/ui/separator"
import { SidebarUserMenu } from "@/components/sidebar-user-menu"
import { useProfile } from "@/api-config/queries/auth.queries"

const generalNav = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Users", href: "/users", icon: Users },
  { title: "Roles", href: "/roles", icon: Shield },
]

const projectManagementNav = [
  { title: "Projects", href: "/projects", icon: FolderKanban },
  {
    title: "Strategic Alignments",
    href: "/strategic-alignments",
    icon: Target,
  },
  {
    title: "Project Resources",
    href: "/project-resources",
    icon: UsersRound,
  },
]

const otherNav = [
  { title: "Settings", href: "/settings", icon: Settings },
]

const allNav = [...generalNav, ...projectManagementNav, ...otherNav]

export function AppSidebar({ collapsed = false, onNavigateClick }: { collapsed?: boolean; onNavigateClick?: () => void }) {
  const location = useLocation()
  const { data: profile } = useProfile()
  const roleName = profile?.role?.name

  const isActive = (href: string) => {
    if (href === "/") return location.pathname === "/"
    if (href === "/settings") return location.pathname.startsWith("/settings")
    return location.pathname === href
  }

  if (collapsed) {
    return (
      <aside className="flex h-full min-h-0 w-16 shrink-0 flex-col items-center border-r bg-card/50 dark:bg-card">
        <div className="flex h-14 w-full items-center justify-center border-b">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <AppLogo size="sm" />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto w-full py-3 space-y-0.5 flex flex-col items-center">
          {allNav.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              onClick={onNavigateClick}
              title={item.title}
              className={cn(
                "relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                isActive(item.href)
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
            </Link>
          ))}
        </nav>

        <Separator className="w-full" />

        <div className="p-2 w-full flex justify-center">
          <SidebarUserMenu collapsed />
        </div>
      </aside>
    )
  }

  const NavLink = ({
    item,
    active,
  }: {
    item: (typeof generalNav)[0] | (typeof projectManagementNav)[0] | (typeof otherNav)[0]
    active: boolean
  }) => (
    <Link
      to={item.href}
      onClick={onNavigateClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      <item.icon className="h-4 w-4 shrink-0 opacity-80" />
      <span className="flex-1">{item.title}</span>
      {item.title === "Settings" ? (
        <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />
      ) : null}
    </Link>
  )

  return (
    <aside className="flex h-full min-h-0 w-64 flex-col border-r border-border bg-card shrink-0">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4 min-w-0">
        <AppLogo size="sm" className="shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <span className="truncate font-semibold text-foreground text-sm leading-tight">
            PMO Project Portfolio
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {roleName || "Project Management Office"}
          </span>
        </div>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3 space-y-5">
        <div>
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            General
          </p>
          <div className="space-y-0.5">
            {generalNav.map((item) => (
              <NavLink key={item.href} item={item} active={isActive(item.href)} />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Project Management
          </p>
          <div className="space-y-0.5">
            {projectManagementNav.map((item) => (
              <NavLink key={item.href} item={item} active={isActive(item.href)} />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Other
          </p>
          <div className="space-y-0.5">
            {otherNav.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={item.href === "/settings" ? location.pathname.startsWith("/settings") : isActive(item.href)}
              />
            ))}
          </div>
        </div>
      </nav>

      <Separator className="shrink-0" />

      <div className="shrink-0 p-3">
        <SidebarUserMenu />
      </div>
    </aside>
  )
}
