import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { work } from '../content'
import { gentle, Item, Reveal } from '../lib/motion'
import { ArrowUpRight } from '../lib/icons'

function Preview({ item }: { item: (typeof work.items)[number] }) {
  const frame = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [hover, setHover] = useState(false)
  const [canHover, setCanHover] = useState(true)
  const [dist, setDist] = useState(0)
  const inView = useInView(frame, { amount: 0.6 })

  useEffect(() => { setCanHover(window.matchMedia('(hover: hover) and (pointer: fine)').matches) }, [])
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight
      setDist(Math.max(0, (w * item.h) / item.w - h))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [item.w, item.h])

  const active = !reduce && (canHover ? hover : inView)

  return (
    <motion.a
      href={item.url}
      target="_blank"
      rel="noopener"
      aria-label={`${item.name}, ${item.trade}, ${item.city}. Opens the live site.`}
      className="card group block overflow-hidden"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      whileHover={{ y: -2, boxShadow: 'var(--shadow-lg)' }}
      style={{ boxShadow: 'var(--shadow-md)' }}
      transition={gentle}
    >
      <div className="flex h-8 items-center gap-1.5 border-b border-line px-3">
        <span className="h-2 w-2 rounded-full border border-line-strong" />
        <span className="h-2 w-2 rounded-full border border-line-strong" />
        <span className="h-2 w-2 rounded-full border border-line-strong" />
        <span className="t-mono ml-3 truncate">{item.host}</span>
      </div>
      <div ref={frame} className="relative aspect-[16/10] overflow-hidden bg-bg">
        <img
          src={item.img}
          alt=""
          width={item.w}
          height={item.h}
          loading="lazy"
          decoding="async"
          className="absolute inset-x-0 top-0 h-auto w-full will-change-transform"
          style={{
            transform: `translateY(${active ? -dist : 0}px)`,
            transition: `transform ${active ? 6 : 1.2}s cubic-bezier(.45,0,.55,1)`,
          }}
        />
      </div>
    </motion.a>
  )
}

export function Work() {
  return (
    <section id="work" aria-labelledby="work-h" className="container-x section-y">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <Item as="h2" className="t-h2"><span id="work-h">{work.h2}</span></Item>
        <Item as="p" className="t-label hidden sm:block">{work.label}</Item>
      </Reveal>
      <ul className="mt-12 md:mt-16">
        {work.items.map((it) => (
          <li key={it.name} className="border-t border-line py-10 first:pt-10 md:py-12">
            <Reveal className="grid items-start gap-6 md:grid-cols-12 md:gap-12">
              <Item className="md:col-span-5">
                <span className="t-mono">({it.n})</span>
                <h3 className="t-h3 mt-3">{it.name}</h3>
                <p className="t-label mt-1.5">{it.trade} · {it.city}</p>
                <a href={it.url} target="_blank" rel="noopener" className="text-link mt-5 inline-flex h-11 items-center gap-1.5 rounded-[6px] text-[14px] font-medium">
                  {work.visit} <ArrowUpRight />
                </a>
              </Item>
              <Item className="min-w-0 md:col-span-7"><Preview item={it} /></Item>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
