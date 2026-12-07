export function Logo({ href, label }: { href?: string; label?: string }) {
  const inner = (
    <>
      <span className="wordmark-mark" aria-hidden="true" />
      Buckley Digital
    </>
  )
  return href ? (
    <a href={href} aria-label={label} className="wordmark rounded-[6px]">{inner}</a>
  ) : (
    <span className="wordmark">{inner}</span>
  )
}
