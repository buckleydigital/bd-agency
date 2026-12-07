import { motion } from 'motion/react'
import { BOOKING_URL, footer } from '../content'
import { hoverBtn, Item, Reveal } from '../lib/motion'
import { Logo } from './Logo'
import { ThemeSwitch } from './ThemeSwitch'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-x pt-[72px] md:pt-[96px] lg:pt-[144px]">
        <Reveal className="grid items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-8">
            <Item as="h2" className="t-h2">{footer.h2}</Item>
            <Item as="p" className="t-body mt-5 max-w-[520px]">{footer.body}</Item>
          </div>
          <Item className="md:col-span-4 md:flex md:justify-end">
            <motion.a href={BOOKING_URL} className="btn-primary lg" {...hoverBtn}>{footer.cta}</motion.a>
          </Item>
        </Reveal>

        <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-12 md:mt-28 md:grid-cols-4">
          {footer.cols.map((c) => (
            <div key={c.title}>
              <h3 className="t-label">{c.title}</h3>
              <ul className="mt-3 space-y-1">
                {c.links.map((l) => (
                  <li key={l.label} className="text-[14px] text-ink-2">
                    {l.href ? (
                      <a href={l.href} className="inline-flex min-h-9 items-center rounded-[6px] break-all transition-colors duration-150 hover:text-ink">{l.label}</a>
                    ) : (
                      <span className="inline-flex min-h-9 items-center">{l.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line py-6">
          <Logo />
          <div className="flex items-center gap-5">
            <span className="t-label">{footer.copyright}</span>
            <ThemeSwitch />
          </div>
        </div>
      </div>
    </footer>
  )
}
