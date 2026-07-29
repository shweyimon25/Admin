import { useEffect, useState } from "react"

export function useDebouncedFilters<T extends Record<string, string>>(
  initial: T,
  delay = 300
) {
  const [filters, setFilters] = useState(initial)
  const [debounced, setDebounced] = useState(initial)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(filters), delay)
    return () => clearTimeout(timer)
  }, [filters, delay])

  const setFilter = (key: keyof T, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const clear = () => {
    setFilters(initial)
    setDebounced(initial)
  }

  const hasActive = Object.values(debounced).some((value) => value !== "")

  return { filters, debounced, setFilter, clear, hasActive }
}
