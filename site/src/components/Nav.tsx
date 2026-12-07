import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BOOKING_URL, nav } from '../content'
import { gentle, hoverBtn } from '../lib/motion'
import { Logo } from './Logo'
import { ThemeSwitch } from './ThemeSwitch'

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-50">
      <div
        className="relative z-10 border-b backdrop-blur-[12px] transition-[border-color] duration-200"
        style={{ background: 'color-mix(in srgb, var(--bg) 80%, transparent)', borderColor: scrolled || open ? 'var(--line)' : 'transparent' }}
      >
        <div className="container-x flex h-16 items-center justify-between gap-6">
          <Logo href="#top" label="Buckley Digital, back to top" />
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {nav.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="rounded-[6px] text-[14px] font-medium text-ink-2 transition-colors duration-150 hover:text-ink">{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="hidden lg:block"><ThemeSwitch /></div>
            <motion.a href={BOOKING_URL} className="btn-primary" {...hoverBtn}>{nav.cta}</motion.a>
            <button
              type="button"
              className="-mr-2 grid h-11 w-11 place-items-center rounded-sm md:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <motion.path d="M3 6h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" animate={open ? { d: 'M4 4l10 10' } : { d: 'M3 6h12' }} transition={gentle} />
                <motion.path d="M3 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" animate={open ? { d: 'M4 14L14 4' } : { d: 'M3 12h12' }} transition={gentle} />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            className="absolute inset-x-0 top-16 border-b border-line bg-card md:hidden"
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ ...gentle, opacity: { duration: 0.15 } }}
          >
            <ul className="container-x py-2">
              {nav.links.map((l) => (
                <li key={l.href} className="border-b border-line last:border-0">
                  <a href={l.href} onClick={() => setOpen(false)} className="flex h-12 items-center text-[16px] font-medium text-ink">{l.label}</a>
                </li>
              ))}
            </ul>
            <div className="container-x border-t border-line py-4">
              <ThemeSwitch variant="full" />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
