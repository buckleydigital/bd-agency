import { useId } from 'react'
import { motion } from 'motion/react'
import { spring } from '../lib/motion'
import { useTheme, type Theme } from '../lib/theme'

const icons: Record<Theme, React.ReactNode> = {
  light: (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1.5v1.25M8 13.25v1.25M14.5 8h-1.25M2.75 8H1.5M12.6 3.4l-.9.9M4.3 11.7l-.9.9M12.6 12.6l-.9-.9M4.3 4.3l-.9-.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  dark: (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M13.5 9.6A5.75 5.75 0 0 1 6.4 2.5a5.75 5.75 0 1 0 7.1 7.1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  system: (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.75" y="2.5" width="12.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 14h5M8 11v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
}
const labels: Record<Theme, string> = { light: 'Light', dark: 'Dark', system: 'System' }
const order: Theme[] = ['light', 'dark', 'system']

/** Light / dark / system. `compact` is icon-only for the nav bar; `full` shows labels and 44px targets. */
export function ThemeSwitch({ variant = 'compact' }: { variant?: 'compact' | 'full' }) {
  const [theme, setTheme] = useTheme()
  const id = useId()
  const full = variant === 'full'
  return (
    <div role="radiogroup" aria-label="Colour theme" className={`flex rounded-[10px] border border-line bg-bg p-[3px] ${full ? 'w-full' : ''}`}>
      {order.map((t) => {
        const on = t === theme
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={full ? undefined : labels[t]}
            title={labels[t]}
            onClick={() => setTheme(t)}
            className={`relative grid place-items-center rounded-[7px] transition-colors duration-150 ${full ? 'h-10 flex-1' : 'h-7 w-8'} ${on ? 'text-ink' : 'text-ink-3 hover:text-ink'}`}
          >
            {on && <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-[7px] border border-line bg-card shadow-sm" transition={spring} />}
            <span className="relative flex items-center gap-2 text-[14px] font-medium">
              {icons[t]}
              {full && labels[t]}
            </span>
          </button>
        )
      })}
    </div>
  )
}
