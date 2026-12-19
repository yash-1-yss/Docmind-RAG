import { Moon, Sun, Sunset } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const THEME_OPTIONS = [
  { id: 'night', label: 'Night', shortLabel: 'Night', icon: Moon },
  { id: 'light', label: 'Light', shortLabel: 'Light', icon: Sun },
  { id: 'night-light', label: 'Night Light', shortLabel: 'Warm', icon: Sunset },
]

export default function ThemeToggle({ variant = 'segmented' }) {
  const { theme, setTheme } = useTheme()

  if (variant === 'compact') {
    return (
      <div
        role="radiogroup"
        aria-label="Color theme"
        className="inline-flex items-center gap-0.5 rounded-full border border-line bg-elevated/90 p-1 backdrop-blur-md"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {THEME_OPTIONS.map((option) => {
          const Icon = option.icon
          const active = theme === option.id
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={option.label}
              title={option.label}
              onClick={() => setTheme(option.id)}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                active
                  ? 'bg-accent text-accent-fg shadow-xs'
                  : 'text-content-faint hover:bg-elevated-strong hover:text-content'
              }`}
            >
              <Icon size={14} strokeWidth={2} />
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-elevated-soft p-1"
    >
      {THEME_OPTIONS.map((option) => {
        const Icon = option.icon
        const active = theme === option.id
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            title={option.label}
            onClick={() => setTheme(option.id)}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-medium transition ${
              active
                ? 'bg-accent-soft text-accent-on-soft ring-1 ring-inset ring-accent-border'
                : 'text-content-faint hover:bg-elevated-strong hover:text-content-secondary'
            }`}
          >
            <Icon size={12} strokeWidth={2} />
            <span>{option.shortLabel}</span>
          </button>
        )
      })}
    </div>
  )
}

