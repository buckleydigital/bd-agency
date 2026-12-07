import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { process } from '../content'
import { easeOut, gentle, Item, Reveal } from '../lib/motion'

/** Steps through a timeline once `play` is true. Returns how many beats have passed. */
function useBeats(play: boolean, beats: number[]) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? beats.length : 0)
  useEffect(() => {
    if (!play) return
    if (reduce) { setN(beats.length); return }
    setN(0)
    const ids = beats.map((ms, i) => window.setTimeout(() => setN(i + 1), ms))
    return () => ids.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, reduce])
  return n
}

function Tick({ on, className = '' }: { on: boolean; className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className={className}>
      <motion.path d="M2.5 7.4 5.6 10.3 11.5 3.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.35, ease: easeOut }} />
    </svg>
  )
}

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const times = ['9:00', '9:30', '10:15', '11:00', '1:30', '3:00']
const taken = new Set(['0-0', '0-3', '1-1', '2-2', '2-4', '3-0', '3-5', '4-3', '1-4', '4-1'])

function CalendarCard({ play }: { play: boolean }) {
  const b = useBeats(play, [600, 760, 1100])
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <span className="t-label">15-min call</span>
        <span className="t-mono">Week of 14 Dec</span>
      </div>
      <div className="mt-5 grid flex-1 grid-cols-5 gap-1.5 sm:gap-2" aria-hidden="true">
        {days.map((d, di) => (
          <div key={d} className="flex min-w-0 flex-col gap-1.5 sm:gap-2">
            <span className="t-mono text-center">{d}</span>
            {times.map((t, ti) => {
              const key = `${di}-${ti}`
              const isPick = key === '1-2'
              const isTaken = taken.has(key)
              const booked = isPick && b >= 2
              return (
                <motion.div
                  key={t}
                  className={`flex h-9 items-center justify-center rounded-[8px] border text-[12px] font-mono tnum ${isTaken ? 'border-transparent bg-bg text-transparent' : booked ? 'border-ink bg-card text-ink' : 'border-line bg-card text-ink-3'}`}
                  animate={{ scale: isPick && b === 1 ? 0.96 : 1 }}
                  transition={gentle}
                >
                  {booked ? <Tick on={b >= 3} className="text-won" /> : t}
                </motion.div>
              )
            })}
          </div>
        ))}
      </div>
      <motion.p className="mt-4 text-[14px] text-ink" initial={false} animate={{ opacity: b >= 3 ? 1 : 0 }} transition={{ duration: 0.25 }}>
        Booked · Tue 10:15 · <span className="text-ink-2">15 minutes, on the phone</span>
      </motion.p>
    </div>
  )
}

const lines = ['Phone-first website, 8 pages', 'Service and suburb pages', 'Quote form into your inbox and CRM', 'Google Business Profile set up']

function QuoteCard({ play }: { play: boolean }) {
  const b = useBeats(play, [300, 650, 1000, 1350, 1800])
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-baseline justify-between">
        <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Quote</span>
        <span className="t-mono">#0142 · Your Bathroom Co.</span>
      </div>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {lines.map((l, i) => (
          <motion.li key={l} className="flex h-11 items-center justify-between gap-3 text-[14px] text-ink"
            initial={false} animate={{ opacity: b > i ? 1 : 0, x: b > i ? 0 : -6 }} transition={gentle}>
            <span className="truncate">{l}</span>
            <span className="t-mono shrink-0">Included</span>
          </motion.li>
        ))}
      </ul>
      <motion.div className="mt-auto flex items-end justify-between pt-6" initial={false} animate={{ opacity: b >= 5 ? 1 : 0 }} transition={{ duration: 0.3 }}>
        <span className="t-label">Fixed price · in writing</span>
        <span className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">$2,000</span>
      </motion.div>
    </div>
  )
}

function LiveCard({ play }: { play: boolean }) {
  const b = useBeats(play, [800, 1600])
  const live = b >= 1
  return (
    <div className="relative flex h-full flex-col">
      <div className="flex h-10 items-center gap-3 rounded-[10px] border border-line bg-bg px-3">
        <span className="t-mono truncate text-ink-2">yourbathroomco.com.au</span>
        <span className="ml-auto inline-flex h-6 items-center gap-1.5 rounded-full border border-line bg-card px-2.5 text-[12px] font-medium text-ink">
          <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${live ? 'bg-won' : 'bg-line-strong'}`} />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={live ? 'l' : 's'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={gentle}>
              {live ? 'Live' : 'Staging'}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
      <div className="mt-4 flex-1 space-y-3" aria-hidden="true">
        <div className="h-28 rounded-[10px] bg-bg" />
        <div className="h-3 w-3/4 rounded-full bg-line-strong" />
        <div className="h-3 w-1/2 rounded-full bg-line" />
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="h-16 rounded-[8px] bg-bg" /><div className="h-16 rounded-[8px] bg-bg" /><div className="h-16 rounded-[8px] bg-bg" />
        </div>
      </div>
      <AnimatePresence>
        {b >= 2 && (
          <motion.div
            className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[12px] border border-line bg-card px-4 py-3"
            style={{ boxShadow: 'var(--shadow-md)' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={gentle}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-won" />
            <span className="whitespace-nowrap text-[14px] font-semibold text-ink">New enquiry</span>
            <span className="truncate text-[14px] text-ink-2">Ensuite · Bulimba</span>
            <span className="t-mono ml-auto shrink-0">now</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const cards = [CalendarCard, QuoteCard, LiveCard]

function CardShell({ children }: { children: React.ReactNode }) {
  return <div className="card min-h-[340px] p-5 sm:p-6 min-[960px]:h-[420px]" style={{ boxShadow: 'var(--shadow-md)' }}>{children}</div>
}

function MobileStepCard({ i }: { i: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const on = useInView(ref, { once: true, amount: 0.5 })
  const C = cards[i]
  return <div ref={ref} className="mt-6 min-w-0"><CardShell><C play={on} /></CardShell></div>
}

export function Process() {
  const stepsRef = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: stepsRef, offset: ['start 0.6', 'end 0.6'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(2, Math.max(0, Math.floor(v * 3)))))
  const ActiveCard = cards[active]

  return (
    <section id="process" aria-labelledby="process-h" className="container-x section-y pt-0 md:pt-0 lg:pt-0">
      <div className="grid gap-12 min-[960px]:grid-cols-12">
        <div className="min-[960px]:col-span-5">
          <Reveal>
            <Item as="h2" className="t-h2"><span id="process-h">{process.h2}</span></Item>
            <Item as="p" className="t-body mt-5 max-w-[440px]">{process.body}</Item>
          </Reveal>

          {/* desktop: scroll-driven list */}
          <ol ref={stepsRef} className="mt-14 hidden min-[960px]:block">
            {process.steps.map((s, i) => (
              <li key={s.n} className="flex min-h-[44vh] items-start last:min-h-[30vh]">
                <div className="border-l-2 pl-5 transition-colors duration-300" style={{ borderColor: active === i ? 'var(--volt)' : 'var(--line)' }} aria-current={active === i ? 'step' : undefined}>
                  <span className="t-mono">{s.n}</span>
                  <h3 className={`t-h3 mt-2 transition-colors duration-300 ${active === i ? '' : '!text-ink-3'}`}>{s.title}</h3>
                  <p className={`mt-2 max-w-[380px] text-[17px] leading-[1.55] transition-colors duration-300 ${active === i ? 'text-ink-2' : 'text-ink-3'}`}>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* mobile: each step with its card */}
          <ol className="mt-10 space-y-14 min-[960px]:hidden">
            {process.steps.map((s, i) => (
              <li key={s.n}>
                <div className="border-l-2 border-volt pl-5">
                  <span className="t-mono">{s.n}</span>
                  <h3 className="t-h3 mt-2">{s.title}</h3>
                  <p className="t-body mt-2">{s.body}</p>
                </div>
                <MobileStepCard i={i} />
              </li>
            ))}
          </ol>
        </div>

        <div className="hidden min-[960px]:col-span-7 min-[960px]:block">
          <div className="sticky top-24">
            <CardShell>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={active}
                  className="h-full"
                  initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                  transition={gentle}
                >
                  <ActiveCard play />
                </motion.div>
              </AnimatePresence>
            </CardShell>
          </div>
        </div>
      </div>
    </section>
  )
}
