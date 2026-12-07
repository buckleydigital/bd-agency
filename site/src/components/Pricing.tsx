import { motion } from 'motion/react'
import { BOOKING_URL, pricing } from '../content'
import { gentle, hoverBtn, Item, Reveal } from '../lib/motion'
import { Check } from '../lib/icons'

export function Pricing() {
  return (
    <section id="pricing" aria-labelledby="pricing-h" className="container-x section-y">
      <Reveal>
        <Item as="h2" className="t-h2"><span id="pricing-h">{pricing.h2}</span></Item>
      </Reveal>
      <Reveal className="mt-12 grid max-w-[760px] gap-4 sm:grid-cols-2 md:mt-16 md:gap-5">
        {pricing.plans.map((p) => (
          <Item key={p.name} className="h-full">
            <motion.article
              className="card flex h-full flex-col p-6"
              style={{ borderColor: p.featured ? 'var(--ink)' : 'var(--line)' }}
              whileHover={{ y: -2, boxShadow: 'var(--shadow-lg)' }}
              transition={gentle}
            >
              <div className="flex min-h-[20px] items-center justify-between gap-3">
                <h3 className="t-h3">{p.name}</h3>
              </div>
              <p className="t-label mt-1 min-h-[18px]">{p.tag ?? ''}</p>
              <p className={`mt-5 flex h-10 items-end font-semibold leading-none text-ink tnum ${p.featured ? 'text-[24px] tracking-[-0.03em]' : 'text-[36px] tracking-[-0.04em]'}`}>{p.price}</p>
              <ul className="mt-6 space-y-3 border-t border-line pt-6">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] leading-[1.45] text-ink-2">
                    <Check className="mt-[3px] shrink-0 text-ink" />{f}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <motion.a href={BOOKING_URL} className={`${p.featured ? 'btn-primary lg' : 'btn-secondary'} w-full`} {...hoverBtn}>{p.cta}</motion.a>
              </div>
            </motion.article>
          </Item>
        ))}
      </Reveal>
      <Reveal className="mt-8 max-w-[560px]">
        <Item as="p" className="t-body">{pricing.note}</Item>
      </Reveal>
    </section>
  )
}
