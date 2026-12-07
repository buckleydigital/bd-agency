import { motion, useReducedMotion } from 'motion/react'
import { BOOKING_URL, hero } from '../content'
import { easeOut, hoverBtn, Item, Reveal } from '../lib/motion'
import { QuoteDemo } from './QuoteDemo'
import { useRef } from 'react'

export function Hero() {
  const replay = useRef<() => void>(() => {})
  const reduce = useReducedMotion()
  return (
    <section id="top" aria-labelledby="hero-h" className="container-x pb-[72px] pt-[40px] md:pb-[96px] md:pt-[64px] lg:pt-[72px]">
      <Reveal>
        <Item>
          <span className="t-label inline-flex h-7 items-center rounded-full border border-line bg-card px-3">{hero.pill}</span>
        </Item>
        <Item as="h1" className="t-h1 mt-6">
          <span id="hero-h">
            {hero.h1[0]}<br className="hidden sm:inline" /> {hero.h1[1].replace(hero.underline, '')}
            <span className="relative inline-block whitespace-nowrap">
              {hero.underline}
              <motion.span
                aria-hidden="true"
                className="absolute bottom-[-0.02em] left-0 right-[0.3em] h-[0.09em] origin-left rounded-full bg-volt"
                initial={{ scaleX: reduce ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, ease: easeOut, delay: reduce ? 0 : 0.5 }}
              />
            </span>
          </span>
        </Item>
      </Reveal>
      <div className="mt-8 grid items-start gap-12 min-[1120px]:grid-cols-12">
        <Reveal className="min-[1120px]:col-span-5 min-[1120px]:pt-2">
          <Item as="p" className="t-body max-w-[420px]">{hero.sub}</Item>
          <Item className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <motion.a href={BOOKING_URL} className="btn-primary lg" {...hoverBtn}>{hero.primary}</motion.a>
            <button type="button" className="text-link inline-flex h-11 items-center rounded-[6px] text-[15px] font-medium" onClick={() => replay.current()}>
              {hero.secondary}
            </button>
          </Item>
          <Item as="p" className="t-mono mt-5">{hero.meta}</Item>
        </Reveal>
        <div className="min-w-0 min-[1120px]:col-span-7">
          <QuoteDemo replayRef={replay} />
        </div>
      </div>
    </section>
  )
}
