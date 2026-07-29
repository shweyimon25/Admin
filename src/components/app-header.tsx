import { Link } from "react-router-dom";
import { PanelLeft, Moon, Sun, Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { AppSidebar } from "@/components/app-sidebar";
import { AppBreadcrumb } from "@/components/app-breadcrumb";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/use-theme";

export function AppHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-2 sm:gap-3 border-b bg-background/95 px-3 sm:px-4 sm:pr-6 backdrop-blur supports-[backdrop-filter]:bg-background/60 min-w-0">
      {/* Left: menu + title + search */}
      <div className="flex flex-1 items-center gap-2 sm:gap-3 min-w-0 overflow-hidden">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger
            className="inline-flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground sm:hidden"
            aria-label="Open menu"
          >
            <PanelLeft className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-64 p-0 gap-0 max-w-[85vw] sm:max-w-[280px] flex flex-col h-full bg-card border-border"
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <AppSidebar onNavigateClick={() => setSheetOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
        <button
          type="button"
          onClick={onMenuClick}
          className={cn(
            "hidden sm:flex size-9 shrink-0 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="h-5 w-5" />
        </button>

        <Link
          to="/"
          className="sm:hidden shrink-0 truncate font-semibold text-foreground text-sm transition-opacity hover:opacity-80"
        >
          PMO Project Portfolio
        </Link>

        <div className="hidden min-w-0 flex-1 sm:block">
          <AppBreadcrumb />
        </div>
      </div>

      {/* Right: theme, settings, avatar */}
      <div className="flex shrink-0 items-center gap-0.5 md:gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={
            theme === "light" ? "Switch to dark mode" : "Switch to light mode"
          }
        >
          {theme === "light" ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </Button>
        <Link to="/settings" aria-label="Settings">
          <Button variant="ghost" size="icon">
            <Settings className="h-4 w-4" />
          </Button>
        </Link>
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary/20 text-primary text-xs font-medium">
            AP
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
