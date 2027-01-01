"use client"

import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/shared/theme/ThemeProvider"
import "./theme-toggle.css"

interface ThemeToggleProps {
  className?: string
}

/**
 * Sliding pill theme switch shared by the landing, auth and recovery headers.
 * The track and icons follow the DinoAuth palette; the knob sits on the left
 * for dark mode and on the right for light mode.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === "dark"
  const label = `Switch to ${isDark ? "light" : "dark"} mode`

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={cn(
        "din-theme-toggle group relative flex h-8 w-16 shrink-0 cursor-pointer items-center justify-between rounded-full border p-1",
        "bg-[var(--din-surface)]",
        "shadow-[inset_0_1px_2px_rgba(22,33,58,0.08)]",
        "transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out motion-reduce:transition-none",
        "active:scale-[0.98]",
        "before:absolute before:-inset-2 before:rounded-full before:content-['']",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 items-center justify-center rounded-full transition-all duration-300 ease-out motion-reduce:transition-none",
          isDark
            ? "translate-x-0 bg-[var(--din-citrus)] text-[#16213a] shadow-[0_2px_8px_rgba(217,243,106,0.28)]"
            : "translate-x-8 bg-[var(--din-cobalt)] text-white shadow-[0_2px_8px_rgba(54,89,255,0.32)]",
        )}
      >
        {isDark ? (
          <Moon className="size-4" strokeWidth={1.5} />
        ) : (
          <Sun className="size-4" strokeWidth={1.5} />
        )}
      </span>

      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 items-center justify-center rounded-full bg-transparent text-[var(--din-muted)] transition-all duration-300 ease-out motion-reduce:transition-none",
          isDark ? "translate-x-0" : "-translate-x-8",
        )}
      >
        {isDark ? (
          <Sun className="size-4" strokeWidth={1.5} />
        ) : (
          <Moon className="size-4" strokeWidth={1.5} />
        )}
      </span>
    </button>
  )
}
