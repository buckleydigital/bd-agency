import { motion, useReducedMotion, type Transition, type Variants } from 'motion/react'
import type { ReactNode, ElementType } from 'react'

export const spring: Transition = { type: 'spring', stiffness: 260, damping: 30, mass: 0.9 }
export const gentle: Transition = { type: 'spring', stiffness: 140, damping: 24 }
export const easeOut = [0.22, 1, 0.36, 1] as const

export const hoverBtn = { whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, transition: spring }

export function useEntrance(): { container: Variants; item: Variants } {
  const reduce = useReducedMotion()
  return {
    container: { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.06 } } },
    item: reduce
      ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.15 } } }
      : { hidden: { opacity: 0, y: 12, filter: 'blur(4px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: spring } },
  }
}

/** Staggered entrance group: children wrapped in <Item> animate in once at 20% visibility. */
export function Reveal({ children, className, as = 'div', amount = 0.2 }: { children: ReactNode; className?: string; as?: ElementType; amount?: number }) {
  const { container } = useEntrance()
  const M = (motion as unknown as Record<string, ElementType>)[as as string] ?? motion.div
  return (
    <M className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount }}>
      {children}
    </M>
  )
}

export function Item({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: ElementType }) {
  const { item } = useEntrance()
  const M = (motion as unknown as Record<string, ElementType>)[as as string] ?? motion.div
  return <M className={className} variants={item}>{children}</M>
}
