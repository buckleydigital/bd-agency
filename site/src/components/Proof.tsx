import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { proof } from '../content'
import { Item, Reveal } from '../lib/motion'

function Stat({ value, from, format, label }: (typeof proof)[number]) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const [n, setN] = useState(from)
  useEffect(() => {
    if (!inView) return
    if (reduce) { setN(value); return }
    const a = animate(from, value, { duration: 1.2, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) })
    return () => a.stop()
  }, [inView, reduce, from, value])
  return (
    <div ref={ref}>
      <div className="text-[36px] font-semibold leading-none tracking-[-0.04em] text-ink tnum" aria-hidden="true">{format(n)}</div>
      <p className="t-label mt-2.5 text-[14px] text-ink-2">{label}</p>
      <span className="sr-only">{`${format(value)} ${label}`}</span>
    </div>
  )
}

export function Proof() {
  return (
    <section aria-label="At a glance" className="border-y border-line">
      <Reveal className="container-x grid gap-8 py-8 sm:grid-cols-3 sm:gap-6">
        {proof.map((p) => (
          <Item key={p.label}><Stat {...p} /></Item>
        ))}
      </Reveal>
    </section>
  )
}
