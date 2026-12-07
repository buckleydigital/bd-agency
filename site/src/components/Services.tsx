import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { services } from '../content'
import { easeOut, gentle, Item, Reveal } from '../lib/motion'
import { ArrowUpRight } from '../lib/icons'
import { RoofVisualiser } from './RoofVisualiser'

function Card({ title, body, children, className = '' }: { title: string; body: string; children: React.ReactNode; className?: string }) {
  return (
    <Item className={`h-full min-w-0 ${className}`}>
      <motion.article className="card flex h-full flex-col p-6" whileHover={{ y: -2, boxShadow: 'var(--shadow-lg)' }} transition={gentle}>
        <h3 className="t-h3">{title}</h3>
        <p className="t-body mt-2 max-w-[460px]">{body}</p>
        <div className="mt-6 flex-1">{children}</div>
      </motion.article>
    </Item>
  )
}

function GoogleList() {
  const g = services.google
  return (
    <div className="overflow-hidden rounded-[10px] border border-line">
      <div className="flex h-11 items-center gap-2.5 border-b border-line bg-bg px-3.5">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="text-ink-3"><circle cx="6" cy="6" r="4.25" stroke="currentColor" strokeWidth="1.5" /><path d="m9.2 9.2 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
        <span className="truncate text-[14px] text-ink">{g.query}</span>
      </div>
      <ol className="divide-y divide-line">
        <li className="px-3.5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="t-mono text-ink">1</span>
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{g.top.name}</span>
          </div>
          <p className="t-label mt-0.5 pl-[18px]">{g.top.meta}</p>
          <p className="mt-1 pl-[18px] text-[13px] leading-[1.45] text-ink-2">{g.top.snippet}</p>
        </li>
        {[0.62, 0.48, 0.55].map((w, i) => (
          <li key={i} className="flex items-start gap-2 px-3.5 py-3.5" aria-hidden="true">
            <span className="t-mono">{i + 2}</span>
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-2.5 rounded-full bg-line" style={{ width: `${w * 100}%` }} />
              <div className="h-2 rounded-full bg-bg" style={{ width: `${w * 100 + 20}%` }} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function PhoneBuild() {
  const ref = useRef<HTMLDivElement>(null)
  const on = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const done = on || !!reduce
  const t = (i: number) => ({ ...gentle, delay: reduce ? 0 : 0.15 + i * 0.08 })
  const blocks = [
    { h: 10, w: '38%', bg: 'var(--line)' },
    { h: 64, w: '100%', bg: 'var(--bg)' },
    { h: 10, w: '82%', bg: 'var(--line-strong)' },
    { h: 10, w: '60%', bg: 'var(--line-strong)' },
    { h: 22, w: '46%', bg: 'var(--ink)' },
  ]
  return (
    <div ref={ref} className="flex items-end gap-5">
      <div className="h-[200px] w-[116px] shrink-0 overflow-hidden rounded-[22px] border border-line-strong bg-card p-2.5 pt-4" aria-hidden="true">
        <div className="flex flex-col gap-2">
          {blocks.map((b, i) => (
            <motion.div
              key={i}
              layout
              className="rounded-[4px]"
              initial={false}
              animate={done ? { opacity: 1, height: b.h, width: b.w } : { opacity: 0.4, height: 6, width: '24%' }}
              transition={t(i)}
              style={{ background: b.bg }}
            />
          ))}
          <div className="grid grid-cols-2 gap-1.5">
            {[0, 1].map((i) => (
              <motion.div key={i} className="rounded-[4px] bg-bg" initial={false} animate={done ? { height: 34, opacity: 1 } : { height: 6, opacity: 0.4 }} transition={t(5 + i)} />
            ))}
          </div>
        </div>
      </div>
      <motion.p className="t-mono pb-1" initial={false} animate={{ opacity: done ? 1 : 0 }} transition={{ duration: 0.3, delay: reduce ? 0 : 0.8 }}>
        {services.web.loaded}
      </motion.p>
    </div>
  )
}

function Pipeline() {
  const ref = useRef<HTMLOListElement>(null)
  const on = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const steps = services.leads.steps
  const shown = on || !!reduce
  return (
    <ol ref={ref}>
      {steps.map((s, i) => (
        <li key={s.chip}>
          {i > 0 && (
            <div className="flex w-[72px] justify-center" aria-hidden="true">
              <svg width="2" height="14" viewBox="0 0 2 14" className="text-ink-3">
                <motion.path d="M1 0V14" stroke="currentColor" strokeWidth="1"
                  initial={false} animate={{ pathLength: shown ? 1 : 0 }} transition={{ duration: 0.25, delay: reduce ? 0 : i * 0.3 - 0.1, ease: easeOut }} />
              </svg>
            </div>
          )}
          <motion.div
            className="grid grid-cols-[72px_1fr] items-center gap-4"
            initial={false}
            animate={{ opacity: shown ? 1 : 0.35 }}
            transition={{ duration: 0.25, delay: reduce ? 0 : i * 0.3 }}
          >
            <span className={`inline-flex h-8 items-center justify-center rounded-full border text-[13px] font-medium ${i === steps.length - 1 ? 'border-ink text-ink' : 'border-line text-ink-2'}`}>
              {s.chip}
            </span>
            <span className="text-[14px] leading-[1.4] text-ink-2">{s.text}</span>
          </motion.div>
        </li>
      ))}
    </ol>
  )
}

export function Services() {
  const s = services
  return (
    <section id="services" aria-labelledby="services-h" className="container-x section-y pt-0 md:pt-0 lg:pt-0">
      <Reveal>
        <Item as="h2" className="t-h2 max-w-[720px]"><span id="services-h">{s.h2}</span></Item>
      </Reveal>
      <Reveal className="mt-12 grid gap-4 md:mt-16 md:grid-cols-12 md:gap-5" amount={0.1}>
        <Card title={s.quote.title} body={s.quote.body} className="md:col-span-7">
          <RoofVisualiser />
          <a href="house-3d.html" className="text-link mt-4 inline-flex h-11 items-center gap-1.5 rounded-[6px] text-[14px] font-medium">
            {s.quote.link} <ArrowUpRight />
          </a>
        </Card>
        <Card title={s.google.title} body={s.google.body} className="md:col-span-5">
          <GoogleList />
        </Card>
        <Card title={s.web.title} body={s.web.body} className="md:col-span-6">
          <PhoneBuild />
        </Card>
        <Card title={s.leads.title} body={s.leads.body} className="md:col-span-6">
          <Pipeline />
        </Card>
      </Reveal>
    </section>
  )
}
