import * as React from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface DialogContextValue {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const DialogContext = React.createContext<DialogContextValue | null>(null)

export function Dialog({
  open,
  onOpenChange,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) {
  const [isOpen, setIsOpen] = React.useState(open ?? false)
  const isControlled = open !== undefined

  React.useEffect(() => {
    if (isControlled) setIsOpen(open)
  }, [isControlled, open])

  const value: DialogContextValue = {
    open: isControlled ? open! : isOpen,
    onOpenChange: onOpenChange ?? setIsOpen,
  }

  return (
    <DialogContext.Provider value={value}>{children}</DialogContext.Provider>
  )
}

export function DialogTrigger({
  children,
  asChild,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean
  children: React.ReactNode
}) {
  const ctx = React.useContext(DialogContext)
  if (!ctx) return null

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{ onClick?: () => void }>, {
      onClick: () => ctx.onOpenChange(true),
    })
  }

  return (
    <button type="button" {...props} onClick={() => ctx.onOpenChange(true)}>
      {children}
    </button>
  )
}

export function DialogContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const ctx = React.useContext(DialogContext)
  if (!ctx || !ctx.open) return null

  const content = (
    <>
      <div
        className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-[1px]"
        onClick={() => ctx.onOpenChange(false)}
        aria-hidden
      />
      <div
        className={cn(
          "fixed left-1/2 top-1/2 z-[201] flex w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-background shadow-2xl",
          className
        )}
        {...props}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-3 top-3 z-10 h-8 w-8 text-muted-foreground"
          onClick={() => ctx.onOpenChange(false)}
          aria-label="Close dialog"
        >
          <X className="h-4 w-4" />
        </Button>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </>
  )

  if (typeof document !== "undefined") {
    return createPortal(content, document.body)
  }

  return content
}

export function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col space-y-1.5 pr-8 text-center sm:text-left", className)}
      {...props}
    />
  )
}

export function DialogTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={cn("text-lg font-semibold leading-none tracking-tight", className)}
      {...props}
    />
  )
}

export function DialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props} />
  )
}

export function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

export function DialogClose({
  children,
  asChild,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
  const ctx = React.useContext(DialogContext)
  const close = () => ctx?.onOpenChange(false)

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>
    return React.cloneElement(child, {
      onClick: (e: React.MouseEvent) => {
        close()
        child.props.onClick?.(e)
      },
    })
  }

  return (
    <button type="button" {...props} className={className} onClick={close}>
      {children}
    </button>
  )
}
