import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { statement } from '../content'

function Word({ word, i, n, p }: { word: string; i: number; n: number; p: MotionValue<number> }) {
  const color = useTransform(p, [i / n, (i + 1) / n], ['var(--ink-3)', 'var(--ink)'])
  return <motion.span style={{ color }}>{word} </motion.span>
}

export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] })
  const words = statement.text.split(' ')
  return (
    <section aria-label="What we do" className="border-y border-line">
      <div className="container-x section-y">
        <p ref={ref} className="max-w-[900px] text-[clamp(28px,3.6vw,44px)] font-medium leading-[1.2] tracking-[-0.03em] text-ink" style={{ textWrap: 'balance' }}>
          <span className="sr-only">{statement.text}</span>
          <span aria-hidden="true">
            {reduce ? statement.text : words.map((w, i) => <Word key={i} word={w} i={i} n={words.length} p={scrollYProgress} />)}
          </span>
        </p>
        <p className="t-label mt-8">{statement.label}</p>
      </div>
    </section>
  )
}
