import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { faq } from '../content'
import { gentle, Item, Reveal, spring } from '../lib/motion'

function Row({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId()
  return (
    <li className="border-b border-line">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle}
          className="flex min-h-16 w-full items-center justify-between gap-6 rounded-[6px] py-4 text-left text-[17px] font-medium tracking-[-0.01em] text-ink">
          {q}
          <motion.svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="shrink-0 text-ink-2" animate={{ rotate: open ? 45 : 0 }} transition={spring}>
            <path d="M7 1.5v11M1.5 7h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </motion.svg>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} key="a" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={gentle} className="overflow-hidden">
            <p className="t-body max-w-[640px] pb-6">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" aria-labelledby="faq-h" className="container-x section-y pt-0 md:pt-0 lg:pt-0">
      <div className="grid gap-10 md:grid-cols-12 md:gap-12">
        <Reveal className="md:col-span-4">
          <Item as="h2" className="t-h2"><span id="faq-h">{faq.h2}</span></Item>
        </Reveal>
        <Reveal className="md:col-span-8">
          <Item as="ul" className="border-t border-line">
            {faq.items.map((f, i) => (
              <Row key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
            ))}
          </Item>
        </Reveal>
      </div>
    </section>
  )
}
