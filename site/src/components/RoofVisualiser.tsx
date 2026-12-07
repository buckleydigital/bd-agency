import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { services } from '../content'

/* Recolours only the metal roof (and gutters) of the demo photo.
   roof-golden-mask.png: red channel = roof sheeting, green = gutters and fascia.
   Each masked pixel keeps its light relative to the layer's average colour,
   so reflections and ribs survive a colour swap. */

const S2L = new Float32Array(256)
for (let i = 0; i < 256; i++) { const c = i / 255; S2L[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }
const L2S = new Uint8ClampedArray(4097)
for (let i = 0; i <= 4096; i++) { const l = i / 4096; L2S[i] = Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)) }
const hexLin = (h: string): [number, number, number] => [S2L[parseInt(h.slice(1, 3), 16)], S2L[parseInt(h.slice(3, 5), 16)], S2L[parseInt(h.slice(5, 7), 16)]]

type Layer = { idx: Uint32Array; a: Float32Array; r: Float32Array; g: Float32Array; b: Float32Array; n: number }

function makeLayer(alpha: Float32Array, base: Uint8ClampedArray): Layer | null {
  let n = 0
  for (let k = 0; k < alpha.length; k++) if (alpha[k] > 0.01) n++
  if (!n) return null
  const idx = new Uint32Array(n), a = new Float32Array(n), lr = new Float32Array(n), lg = new Float32Array(n), lb = new Float32Array(n)
  let j = 0, sr = 0, sg = 0, sb = 0, sw = 0
  for (let k = 0; k < alpha.length; k++) {
    const w = alpha[k]
    if (w <= 0.01) continue
    const p = k * 4, r = S2L[base[p]], g = S2L[base[p + 1]], b = S2L[base[p + 2]]
    idx[j] = p; a[j] = w; lr[j] = r; lg[j] = g; lb[j] = b; j++
    if (w > 0.6) { sr += r; sg += g; sb += b; sw++ }
  }
  sw = sw || 1
  const mr = sr / sw, mg = sg / sw, mb = sb / sw
  for (j = 0; j < n; j++) { lr[j] /= mr; lg[j] /= mg; lb[j] /= mb }
  return { idx, a, r: lr, g: lg, b: lb, n }
}

function paint(out: Uint8ClampedArray, base: Uint8ClampedArray, layer: Layer | null, col: number[] | null) {
  if (!layer || !col) return
  const cr = col[0] * 4096, cg = col[1] * 4096, cb = col[2] * 4096
  for (let j = 0; j < layer.n; j++) {
    const p = layer.idx[j], w = layer.a[j]
    const r = L2S[Math.min(4096, (layer.r[j] * cr) | 0)], g = L2S[Math.min(4096, (layer.g[j] * cg) | 0)], b = L2S[Math.min(4096, (layer.b[j] * cb) | 0)]
    out[p] = base[p] + (r - base[p]) * w; out[p + 1] = base[p + 1] + (g - base[p + 1]) * w; out[p + 2] = base[p + 2] + (b - base[p + 2]) * w
  }
}

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src })

function Swatch({ name, color, on, onClick }: { name: string; color: string | null; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      aria-label={name}
      title={name}
      onClick={onClick}
      className="grid h-11 w-9 place-items-center rounded-[8px]"
    >
      <span
        className="block h-6 w-6 rounded-[6px] border border-line-strong"
        style={{
          background: color ?? 'var(--card)',
          boxShadow: on ? '0 0 0 2px var(--card), 0 0 0 4px var(--ink)' : undefined,
        }}
      >
        {!color && <svg viewBox="0 0 24 24" className="h-full w-full text-ink-3" aria-hidden="true"><path d="M5 19 19 5" stroke="currentColor" strokeWidth="1.5" /></svg>}
      </span>
    </button>
  )
}

export function RoofVisualiser() {
  const q = services.quote
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const inView = useInView(wrap, { once: true, margin: '200px' })
  const reduce = useReducedMotion()
  const [roof, setRoof] = useState(0)
  const [trim, setTrim] = useState(0)
  const [before, setBefore] = useState(false)
  const [ready, setReady] = useState(false)
  const st = useRef<{ ctx: CanvasRenderingContext2D; img: ImageData; base: Uint8ClampedArray; roof: Layer | null; trim: Layer | null; cur: { roof: number[]; trim: number[] } | null; raf: number } | null>(null)

  const draw = () => {
    const s = st.current
    if (!s || !s.cur) return
    const d = s.img.data
    d.set(s.base)
    if (!before) { paint(d, s.base, s.roof, s.cur.roof); paint(d, s.base, s.trim, s.cur.trim) }
    s.ctx.putImageData(s.img, 0, 0)
  }

  useEffect(() => {
    if (!inView) return
    let dead = false
    Promise.all([load('roof-golden-bd.png'), load('roof-golden-mask.png')]).then(([im, mask]) => {
      if (dead || !canvas.current) return
      const c = canvas.current
      const W = (c.width = 960), H = (c.height = Math.round((960 * im.naturalHeight) / im.naturalWidth))
      const ctx = c.getContext('2d', { willReadFrequently: true })!
      ctx.drawImage(im, 0, 0, W, H)
      const img = ctx.getImageData(0, 0, W, H)
      const base = new Uint8ClampedArray(img.data)
      const mc = document.createElement('canvas'); mc.width = W; mc.height = H
      const mx = mc.getContext('2d')!; mx.drawImage(mask, 0, 0, W, H)
      const md = mx.getImageData(0, 0, W, H).data, n = W * H
      const ar = new Float32Array(n), at = new Float32Array(n)
      for (let k = 0; k < n; k++) { ar[k] = md[k * 4] / 255; at[k] = md[k * 4 + 1] / 255 }
      st.current = { ctx, img, base, roof: makeLayer(ar, base), trim: makeLayer(at, base), cur: null, raf: 0 }
      setReady(true)
    }).catch(() => {})
    return () => { dead = true }
  }, [inView])

  // tween between colours
  useEffect(() => {
    const s = st.current
    if (!s || !ready) return
    const r = hexLin(q.roof[roof][1])
    const t = q.trim[trim][1] ? hexLin(q.trim[trim][1]!) : r
    if (!s.cur || reduce) { s.cur = { roof: r, trim: t }; draw(); return }
    const from = { roof: s.cur.roof.slice(), trim: s.cur.trim.slice() }
    const t0 = performance.now()
    cancelAnimationFrame(s.raf)
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 420), e = 1 - Math.pow(1 - k, 3)
      s.cur = { roof: from.roof.map((v, i) => v + (r[i] - v) * e), trim: from.trim.map((v, i) => v + (t[i] - v) * e) }
      draw()
      if (k < 1) s.raf = requestAnimationFrame(step)
    }
    s.raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(s.raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roof, trim, ready, reduce])

  useEffect(() => { draw() /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [before])

  return (
    <div ref={wrap}>
      <div className="relative overflow-hidden rounded-[10px] border border-line bg-bg" style={{ aspectRatio: '1200 / 630' }}>
        <canvas ref={canvas} role="img" aria-label={`A house with a metal roof in ${q.roof[roof][0]}.`} className="absolute inset-0 h-full w-full" />
        <button
          type="button"
          className="absolute bottom-2 right-2 h-9 rounded-full border border-line bg-card px-3 text-[13px] font-medium text-ink shadow-sm select-none"
          onPointerDown={() => setBefore(true)}
          onPointerUp={() => setBefore(false)}
          onPointerLeave={() => setBefore(false)}
          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setBefore(true) } }}
          onKeyUp={() => setBefore(false)}
          aria-pressed={before}
        >
          {q.before}
        </button>
      </div>
      <div className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-[auto_auto] sm:justify-start">
        <div>
          <div className="t-label flex gap-2">{q.roofLabel}<span className="text-ink-2">{q.roof[roof][0]}</span></div>
          <div role="radiogroup" aria-label={`${q.roofLabel} colour`} className="-ml-1.5 flex flex-wrap">
            {q.roof.map(([n, c], i) => <Swatch key={n} name={n} color={c} on={i === roof} onClick={() => setRoof(i)} />)}
          </div>
        </div>
        <div>
          <div className="t-label flex gap-2">{q.trimLabel}<span className="text-ink-2">{q.trim[trim][0]}</span></div>
          <div role="radiogroup" aria-label={`${q.trimLabel} colour`} className="-ml-1.5 flex flex-wrap">
            {q.trim.map(([n, c], i) => <Swatch key={n} name={n} color={c} on={i === trim} onClick={() => setTrim(i)} />)}
          </div>
        </div>
      </div>
    </div>
  )
}
