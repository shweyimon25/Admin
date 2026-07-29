import { useEffect, useState } from "react"
import { Loader2, Moon, Sun } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/toast"
import { useTheme } from "@/hooks/use-theme"
import { type Theme } from "@/lib/theme"
import { cn } from "@/lib/utils"

const themeOptions: {
  value: Theme
  label: string
  description: string
  icon: typeof Sun
}[] = [
  {
    value: "light",
    label: "Light",
    description: "Clean and bright interface for well-lit environments.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Reduced glare and easier on the eyes in low light.",
    icon: Moon,
  },
]

export function SettingsAppearancePage() {
  const { theme, setTheme } = useTheme()
  const toast = useToast()
  const [selectedTheme, setSelectedTheme] = useState<Theme>(theme)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setSelectedTheme(theme)
  }, [theme])

  const hasChanges = selectedTheme !== theme

  const onSave = () => {
    setIsSaving(true)
    setTheme(selectedTheme)
    toast.success({
      title: "Appearance saved",
      description: `${selectedTheme === "light" ? "Light" : "Dark"} mode is now active.`,
    })
    setIsSaving(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          Customize how the app looks on your device. Choose between light and
          dark theme. Changes apply globally.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>Theme</Label>
          <div className="grid gap-3 sm:grid-cols-2">
            {themeOptions.map((option) => {
              const Icon = option.icon
              const isSelected = selectedTheme === option.value

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSelectedTheme(option.value)}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                    "hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border bg-card"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-md",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{option.label}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <Button
          type="button"
          onClick={onSave}
          disabled={!hasChanges || isSaving}
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save appearance"
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
