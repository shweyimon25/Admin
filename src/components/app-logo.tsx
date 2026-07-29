import ayaLogo from "@/assets/aya-logo.png"
import { cn } from "@/lib/utils"

const sizeClasses = {
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-16 w-16",
}

type AppLogoProps = {
  className?: string
  size?: keyof typeof sizeClasses
}

export function AppLogo({ className, size = "md" }: AppLogoProps) {
  return (
    <img
      src={ayaLogo}
      alt="AYA Bank"
      className={cn("rounded-xl object-contain", sizeClasses[size], className)}
    />
  )
}
