import { useCallback, useEffect, useId, useRef, useState, type MutableRefObject } from 'react'
import { animate, AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls } from 'motion/react'
import { demo } from '../content'
import { easeOut, gentle, spring } from '../lib/motion'
import { Check } from '../lib/icons'

type Phase = 'calc' | 'form' | 'thanks'
type Tab = 'customer' | 'you'
type Lead = { id: number; name: string; job: string; size: number; finish: string; suburb: string; timing: string; low: number; high: number; read: boolean }

const aud = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 })
const money = (n: number) => aud.format(n).replace('A$', '$')
const kilo = (n: number) => `$${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`

export function priceRange(job: number, size: number, finish: number) {
  const j = demo.jobs[job]
  const mid = j.base + size * j.perM2[finish]
  const r = (n: number) => Math.round(n / 100) * 100
  return { low: r(mid * 0.905), high: r(mid * 1.077) }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function useIsMobile() {
  const q = '(max-width: 639px)'
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

/* ---------- small parts ---------- */

function RollingPrice({ low, high }: { low: number; high: number }) {
  const reduce = useReducedMotion()
  const lo = useMotionValue(low)
  const hi = useMotionValue(high)
  const text = useTransform([lo, hi], ([a, b]) => `${money(Math.round(Number(a) / 100) * 100)} – ${money(Math.round(Number(b) / 100) * 100)}`)
  useEffect(() => {
    if (reduce) { lo.set(low); hi.set(high); return }
    const a = animate(lo, low, { duration: 0.3, ease: easeOut })
    const b = animate(hi, high, { duration: 0.3, ease: easeOut })
    return () => { a.stop(); b.stop() }
  }, [low, high, reduce, lo, hi])
  return (
    <>
      <motion.span aria-hidden="true" className="block font-mono text-[24px] font-medium tracking-[-0.02em] text-won tnum sm:text-[28px]">{text}</motion.span>
      <span className="sr-only">{`${money(low)} to ${money(high)}`}</span>
    </>
  )
}

function Segmented<T extends string | number>({ label, options, value, onChange, layoutId, size = 'md' }: {
  label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; layoutId: string; size?: 'md' | 'lg'
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-[10px] border border-line bg-bg p-[3px]">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`relative flex-1 whitespace-nowrap rounded-[7px] px-2 text-[13px] font-medium transition-colors duration-150 ${size === 'lg' ? 'h-10' : 'h-8'} ${on ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
          >
            {on && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-[7px] border border-line bg-card shadow-sm" transition={spring} />}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function Chips({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o, i) => {
        const on = i === value
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(i)}
            className={`h-9 rounded-full border bg-card px-3.5 text-[13px] font-medium transition-colors duration-150 ${on ? 'border-ink text-ink' : 'border-line text-ink-2 hover:border-line-strong hover:text-ink'}`}
          >
            {o}
          </button>
        )
      })}
    </div>
  )
}

function Dot({ pulse }: { pulse: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-won"
      animate={pulse ? { opacity: [1, 0.35, 1] } : { opacity: 1 }}
      transition={pulse ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
    />
  )
}

function LeadCard({ lead, compact, onRead }: { lead: Lead; compact: boolean; onRead: () => void }) {
  return (
    <div
      onPointerEnter={onRead}
      onFocus={onRead}
      onClick={onRead}
      tabIndex={0}
      className="list-none overflow-hidden rounded-[12px] border border-line bg-card shadow-sm"
    >
      {compact ? (
        <div className="flex items-center justify-between gap-3 px-3 py-2.5">
          <span className="truncate text-[13px] font-medium text-ink">{lead.name}</span>
          <span className="shrink-0 font-mono text-[12px] text-won tnum">{kilo(lead.low)}–{kilo(lead.high).slice(1)}</span>
        </div>
      ) : (
        <div className="px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-ink"><Dot pulse={!lead.read} />{demo.newLead}</span>
            <span className="t-mono">{demo.justNow}</span>
          </div>
          <p className="mt-1.5 text-[13px] leading-[1.45] text-ink">{lead.name} · {lead.suburb}</p>
          <p className="text-[13px] leading-[1.45] text-ink-2"><span className="whitespace-nowrap">{lead.job}</span> · <span className="whitespace-nowrap">{lead.size} m²</span> · <span className="whitespace-nowrap">{lead.finish}</span></p>
          <p className="text-[13px] leading-[1.45] text-ink-2">{lead.timing}</p>
          <p className="mt-1.5 font-mono text-[13px] font-medium text-won tnum">{money(lead.low)} – {money(lead.high)}</p>
        </div>
      )}
    </div>
  )
}

/* ---------- the demo ---------- */

export function QuoteDemo({ replayRef }: { replayRef: MutableRefObject<() => void> }) {
  const reduce = useReducedMotion()
  const isMobile = useIsMobile()
  const uid = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { once: true, amount: 0.35 })

  const [job, setJob] = useState(1)
  const [size, setSize] = useState(5)
  const [finish, setFinish] = useState(0)
  const [phase, setPhase] = useState<Phase>('calc')
  const [name, setName] = useState('')
  const [suburb, setSuburb] = useState('')
  const [timing, setTiming] = useState(-1)
  const [pressed, setPressed] = useState(false)
  const [leads, setLeads] = useState<Lead[]>([])
  const [smsChars, setSmsChars] = useState(0)
  const [footer, setFooter] = useState(false)
  const [tab, setTab] = useState<Tab>('customer')
  const [thanksName, setThanksName] = useState('')
  const [announce, setAnnounce] = useState('')

  const token = useRef({ cancelled: true })
  const sizeAnim = useRef<AnimationPlaybackControls | null>(null)
  const nextId = useRef(1)
  const timers = useRef<number[]>([])

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const { low, high } = priceRange(job, size, finish)

  const submit = useCallback((v: { name: string; suburb: string; timing: number; job: number; size: number; finish: number }) => {
    const p = priceRange(v.job, v.size, v.finish)
    const lead: Lead = {
      id: nextId.current++,
      name: v.name.trim() || 'You',
      suburb: v.suburb.trim() || 'Brisbane',
      timing: demo.timings[v.timing] ?? demo.timings[1],
      job: demo.jobs[v.job].name,
      size: v.size,
      finish: demo.finishes[v.finish],
      ...p,
      read: false,
    }
    setThanksName(lead.name)
    setPhase('thanks')
    later(() => {
      setLeads((ls) => [lead, ...ls].slice(0, 3))
      setSmsChars(0)
      setAnnounce(`New lead from ${lead.name}, ${lead.suburb}. ${lead.job}, ${money(lead.low)} to ${money(lead.high)}.`)
      if (window.matchMedia('(max-width: 639px)').matches) setTab('you')
    }, reduce ? 0 : 450)
    later(() => {
      setPhase((ph) => (ph === 'thanks' ? 'calc' : ph))
      setName(''); setSuburb(''); setTiming(-1)
    }, reduce ? 2400 : 2600)
  }, [reduce])

  // SMS types itself under the newest lead.
  const top = leads[0]
  const smsText = top ? demo.sms(top.name) : ''
  useEffect(() => {
    if (!top) return
    if (reduce) { setSmsChars(smsText.length); setFooter(true); return }
    let i = 0
    let iv = 0
    const start = window.setTimeout(() => {
      iv = window.setInterval(() => {
        i += 2
        setSmsChars(Math.min(i, smsText.length))
        if (i >= smsText.length) { clearInterval(iv); later(() => setFooter(true), 500) }
      }, 22)
    }, 900)
    return () => { clearTimeout(start); clearInterval(iv) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [top?.id, reduce])

  const finalState = useCallback(() => {
    const s = demo.script
    setJob(s.job); setSize(s.size); setFinish(s.finish); setPhase('calc')
    const p = priceRange(s.job, s.size, s.finish)
    setLeads([{ id: nextId.current++, name: s.name, suburb: s.suburb, timing: demo.timings[s.timing], job: demo.jobs[s.job].name, size: s.size, finish: demo.finishes[s.finish], ...p, read: true }])
    setSmsChars(9999); setFooter(true)
  }, [])

  const run = useCallback(async () => {
    token.current.cancelled = true
    const t = { cancelled: false }
    token.current = t
    timers.current.forEach(clearTimeout); timers.current = []
    sizeAnim.current?.stop()
    const s = demo.script
    setJob(1); setSize(5); setFinish(0); setPhase('calc'); setName(''); setSuburb(''); setTiming(-1)
    setLeads([]); setSmsChars(0); setFooter(false); setTab('customer'); setPressed(false)
    if (reduce) { finalState(); return }
    const go = async (ms: number) => { await wait(ms); if (t.cancelled) throw 0 }
    try {
      await go(600)
      setJob(s.job)
      await go(300)
      await new Promise<void>((res) => {
        sizeAnim.current = animate(5, s.size, { duration: 0.7, ease: easeOut, onUpdate: (v) => setSize(Math.round(v)), onComplete: res })
      })
      await go(250)
      setFinish(s.finish)
      await go(650)
      setPressed(true); await go(140); setPressed(false); await go(100)
      setPhase('form')
      await go(420)
      for (let i = 1; i <= s.name.length; i++) { setName(s.name.slice(0, i)); await go(45) }
      await go(120)
      for (let i = 1; i <= s.suburb.length; i++) { setSuburb(s.suburb.slice(0, i)); await go(40) }
      await go(160)
      setTiming(s.timing)
      await go(320)
      if (t.cancelled) return
      t.cancelled = true
      submit({ name: s.name, suburb: s.suburb, timing: s.timing, job: s.job, size: s.size, finish: s.finish })
    } catch { /* cancelled by the visitor */ }
  }, [reduce, submit, finalState])

  useEffect(() => { if (inView) run() }, [inView, run])

  replayRef.current = () => {
    rootRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    rootRef.current?.focus({ preventScroll: true })
    run()
  }

  const stopScript = () => {
    if (token.current.cancelled) return
    token.current.cancelled = true
    sizeAnim.current?.stop()
  }

  const markRead = (id: number) => setLeads((ls) => ls.map((l) => (l.id === id && !l.read ? { ...l, read: true } : l)))

  const fade = { initial: { opacity: 0, y: reduce ? 0 : 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: reduce ? 0 : -8 }, transition: { duration: 0.22, ease: easeOut } }

  /* ---------- panes ---------- */

  const customer = (
    <div className="relative h-full p-5 sm:p-6">
      <AnimatePresence mode="popLayout" initial={false}>
        {phase === 'calc' && (
          <motion.div key="calc" {...fade} className="flex h-full flex-col">
            <h2 className="text-[20px] font-semibold leading-tight tracking-[-0.02em] text-ink">{demo.title}</h2>
            <div className="mt-5 space-y-4">
              <div>
                <div className="t-label mb-2">{demo.jobLabel}</div>
                <Segmented
                  label={demo.jobLabel}
                  layoutId={`${uid}-job`}
                  value={job}
                  onChange={setJob}
                  options={demo.jobs.map((j, i) => ({ value: i, label: j.name }))}
                />
              </div>
              <div>
                <div className="mb-1 flex items-baseline justify-between">
                  <label htmlFor={`${uid}-size`} className="t-label">{demo.sizeLabel}</label>
                  <span className="font-mono text-[12px] text-ink tnum">{size} m²</span>
                </div>
                <input
                  id={`${uid}-size`}
                  className="range"
                  type="range"
                  min={demo.size.min}
                  max={demo.size.max}
                  step={1}
                  value={size}
                  aria-valuetext={`${size} square metres`}
                  onChange={(e) => setSize(Number(e.target.value))}
                />
              </div>
              <div>
                <div className="t-label mb-2">{demo.finishLabel}</div>
                <Chips label={demo.finishLabel} options={demo.finishes} value={finish} onChange={setFinish} />
              </div>
            </div>
            <div className="mt-auto pt-5">
              <div className="t-label">{demo.priceLabel}</div>
              <div className="mt-1"><RollingPrice low={low} high={high} /></div>
              <motion.button
                type="button"
                className="btn-primary lg mt-4 w-full"
                animate={{ scale: pressed ? 0.98 : 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={spring}
                onClick={() => setPhase('form')}
              >
                {demo.cta}
              </motion.button>
            </div>
          </motion.div>
        )}
        {phase === 'form' && (
          <motion.form
            key="form"
            {...fade}
            className="flex h-full flex-col"
            onSubmit={(e) => { e.preventDefault(); submit({ name, suburb, timing, job, size, finish }) }}
          >
            <h2 className="text-[20px] font-semibold leading-tight tracking-[-0.02em] text-ink">{demo.formTitle}</h2>
            <p className="t-mono mt-2">{demo.jobs[job].name} · {size} m² · {demo.finishes[finish]} · <span className="text-won">{money(low)}–{money(high)}</span></p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="t-label mb-1.5 block">{demo.nameLabel}</span>
                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" maxLength={24}
                  className="h-11 w-full rounded-[10px] border border-line-strong bg-card px-3 text-[15px] text-ink outline-none focus-visible:outline-2 focus-visible:outline-ink" />
              </label>
              <label className="block">
                <span className="t-label mb-1.5 block">{demo.suburbLabel}</span>
                <input value={suburb} onChange={(e) => setSuburb(e.target.value)} autoComplete="off" maxLength={24}
                  className="h-11 w-full rounded-[10px] border border-line-strong bg-card px-3 text-[15px] text-ink outline-none focus-visible:outline-2 focus-visible:outline-ink" />
              </label>
            </div>
            <div className="mt-4">
              <div className="t-label mb-2">{demo.timingLabel}</div>
              <Chips label={demo.timingLabel} options={demo.timings} value={timing} onChange={setTiming} />
            </div>
            <div className="mt-auto flex items-center gap-4 pt-5">
              <motion.button type="submit" className="btn-primary lg flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={spring}>
                {demo.submit}
              </motion.button>
              <button type="button" className="text-link h-11 rounded-[6px] text-[14px] font-medium" onClick={() => setPhase('calc')}>{demo.back}</button>
            </div>
          </motion.form>
        )}
        {phase === 'thanks' && (
          <motion.div key="thanks" {...fade} className="flex h-full flex-col justify-center">
            <svg width="28" height="28" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="text-won">
              <motion.path d="M2.5 7.4 5.6 10.3 11.5 3.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, ease: easeOut }} />
            </svg>
            <p className="mt-3 max-w-[280px] text-[17px] font-medium leading-snug tracking-[-0.01em] text-ink">{demo.thanks(thanksName)}</p>
            <button type="button" className="text-link mt-3 h-11 self-start rounded-[6px] text-[14px] font-medium" onClick={() => setPhase('calc')}>{demo.again}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )

  const you = (
    <div className="flex h-full flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="t-label">{demo.leadsLabel}</span>
        {leads.length > 0 && <span className="t-mono">{leads.length}</span>}
      </div>
      {leads.length === 0 ? (
        <p className="mt-3 text-[14px] text-ink-3">{demo.empty}</p>
      ) : (
        <ul className="mt-3 space-y-2.5" aria-label="Leads">
          <AnimatePresence initial={false}>
            {leads.map((l, i) => (
              <motion.li
                key={l.id}
                layout
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.18 } }}
                transition={gentle}
                className="list-none space-y-2.5"
              >
                <LeadCard lead={l} compact={i > 0} onRead={() => markRead(l.id)} />
                {i === 0 && smsChars > 0 && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={gentle}>
                    <div className="rounded-[16px] rounded-bl-[4px] border border-line bg-card px-3.5 py-2.5 text-[13px] leading-[1.45] text-ink">
                      <span aria-hidden="true">{smsText.slice(0, smsChars)}</span>
                      <span className="sr-only">{smsText}</span>
                    </div>
                    <p className="t-mono mt-1.5 text-[11px] leading-snug">{demo.smsNote}</p>
                  </motion.div>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      onPointerDownCapture={stopScript}
      onKeyDownCapture={stopScript}
      role="region"
      aria-label="Quote tool demo"
      className="relative flex h-[620px] flex-col overflow-hidden rounded-[24px] border border-line bg-card shadow-lg outline-none sm:h-[540px]"
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:px-5">
        <span className="t-label truncate">{demo.business}</span>
        <span className="t-mono shrink-0"><span className="hidden sm:inline">{demo.note}</span><span className="sm:hidden">Demo</span></span>
      </div>

      {isMobile ? (
        <>
          <div className="border-b border-line px-4 py-2">
            <Segmented
              label="View"
              size="lg"
              layoutId={`${uid}-tab`}
              value={tab}
              onChange={setTab}
              options={[{ value: 'customer' as Tab, label: demo.tabs[0] }, { value: 'you' as Tab, label: `${demo.tabs[1]}${leads.some((l) => !l.read) && tab !== 'you' ? ' ·' : ''}` }]}
            />
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={tab} {...fade} className={`h-full ${tab === 'you' ? 'bg-bg' : ''}`}>
                {tab === 'customer' ? customer : you}
              </motion.div>
            </AnimatePresence>
          </div>
        </>
      ) : (
        <div className="flex min-h-0 flex-1">
          <div className="min-w-0 basis-[58%] border-r border-line">{customer}</div>
          <div className="min-w-0 basis-[42%] overflow-hidden bg-bg">{you}</div>
        </div>
      )}

      <motion.div
        className="flex h-9 shrink-0 items-center border-t border-line px-4 sm:px-5"
        initial={false}
        animate={{ opacity: footer ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        aria-hidden={!footer}
      >
        <span className="t-mono flex items-center gap-2 text-ink-2"><Check className="text-won" size={12} />{demo.footer}</span>
      </motion.div>

      <div className="sr-only" aria-live="polite">{announce}</div>
    </div>
  )
}
