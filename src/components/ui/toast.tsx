import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { createPortal } from "react-dom"
import { AlertCircle, CheckCircle2, X } from "lucide-react"
import { cn } from "@/lib/utils"

type ToastType = "success" | "error"

type ToastItem = {
  id: number
  type: ToastType
  title: string
  description?: string
}

type ToastInput = {
  title: string
  description?: string
}

type ToastContextValue = {
  success: (input: ToastInput) => void
  error: (input: ToastInput) => void
}

type ToastHandler = {
  success: (input: ToastInput) => void
  error: (input: ToastInput) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

let toastId = 0
let toastHandler: ToastHandler | null = null

/** Imperative toast API — safe to call from axios / non-React code. */
export const toast = {
  success: (input: ToastInput) => {
    toastHandler?.success(input)
  },
  error: (input: ToastInput) => {
    toastHandler?.error(input)
  },
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toastItem) => toastItem.id !== id))
  }, [])

  const addToast = useCallback(
    (type: ToastType, input: ToastInput) => {
      const id = ++toastId
      setToasts((current) => [...current, { id, type, ...input }])

      window.setTimeout(() => {
        removeToast(id)
      }, 4500)
    },
    [removeToast]
  )

  const value = useMemo<ToastContextValue>(
    () => ({
      success: (input) => addToast("success", input),
      error: (input) => addToast("error", input),
    }),
    [addToast]
  )

  useEffect(() => {
    toastHandler = value
    return () => {
      toastHandler = null
    }
  }, [value])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <div className="pointer-events-none fixed top-4 right-4 z-[9999] flex w-full max-w-sm flex-col gap-2">
            {toasts.map((toastItem) => (
              <div
                key={toastItem.id}
                role="alert"
                className={cn(
                  "pointer-events-auto relative rounded-lg border p-4 pr-10 shadow-lg animate-in slide-in-from-top-2 fade-in",
                  toastItem.type === "success" &&
                    "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
                  toastItem.type === "error" &&
                    "border-destructive bg-red-50 text-destructive dark:bg-red-950 dark:text-red-300"
                )}
              >
                <button
                  type="button"
                  onClick={() => removeToast(toastItem.id)}
                  className="absolute right-2 top-2 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="flex gap-3">
                  {toastItem.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{toastItem.title}</p>
                    {toastItem.description && (
                      <p className="mt-1 whitespace-pre-line text-sm opacity-90">
                        {toastItem.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within ToastProvider")
  }
  return context
}
