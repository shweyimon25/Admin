import { Link } from "react-router-dom"
import { LogOut, Settings, User } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useProfile, useSignOut } from "@/api-config/queries/auth.queries"
import { resolveMediaUrl } from "@/lib/media"
import { cn } from "@/lib/utils"

type UserMenuProps = {
  collapsed?: boolean
  /** Header avatar uses bottom-end dropdown; sidebar uses top/right. */
  variant?: "sidebar" | "header"
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

export function UserMenu({
  collapsed = false,
  variant = "sidebar",
}: UserMenuProps) {
  const signOut = useSignOut()
  const { data: profile } = useProfile()

  const name = profile?.name ?? "User"
  const email = profile?.email ?? ""
  const initials = profile ? getInitials(profile.name) : "U"
  const avatarSrc = resolveMediaUrl(profile?.profileCover)
  const isHeader = variant === "header"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "rounded-lg text-left transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isHeader &&
              "flex size-9 items-center justify-center rounded-full p-0",
            !isHeader &&
              (collapsed
                ? "flex h-9 w-9 items-center justify-center p-0"
                : "flex w-full items-center gap-3 p-2")
          )}
          aria-label="User menu"
        >
          <Avatar className={cn("shrink-0", isHeader ? "h-8 w-8" : "h-9 w-9")}>
            {avatarSrc ? (
              <AvatarImage
                src={avatarSrc}
                alt={name}
                className="object-cover"
              />
            ) : (
              <AvatarFallback
                className={cn(
                  "font-medium",
                  isHeader ? "bg-primary/20 text-primary text-xs" : "text-sm",
                  !isHeader &&
                    (collapsed
                      ? "bg-muted text-foreground"
                      : "bg-primary/20 text-primary")
                )}
              >
                {initials}
              </AvatarFallback>
            )}
          </Avatar>
          {!isHeader && !collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {name}
              </p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
            </div>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        side={isHeader ? "bottom" : collapsed ? "right" : "top"}
        className="w-56"
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 shrink-0">
              {avatarSrc ? (
                <AvatarImage
                  src={avatarSrc}
                  alt={name}
                  className="object-cover"
                />
              ) : (
                <AvatarFallback className="bg-primary/20 text-primary text-sm font-medium">
                  {initials}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex min-w-0 flex-col space-y-1">
              <p className="truncate text-sm font-medium leading-none">{name}</p>
              <p className="truncate text-xs leading-none text-muted-foreground">
                {email}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <User />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/settings/appearance">
            <Settings />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-danger focus:text-danger"
          onSelect={signOut}
        >
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** @deprecated Prefer UserMenu */
export function SidebarUserMenu(props: { collapsed?: boolean }) {
  return <UserMenu {...props} variant="sidebar" />
}
