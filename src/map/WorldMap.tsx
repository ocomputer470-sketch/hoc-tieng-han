import { type CSSProperties, type MouseEvent, useEffect, useRef, useSyncExternalStore } from 'react'
import { REGIONS } from '../content/regions'
import { useStrings } from '../i18n/useStrings'
import { LOCK } from '../forge/icons'
import { useForgeStrings } from '../forge/strings'
import { Pixel } from '../pixel/Pixel'
import { Octopus } from '../pixel/Octopus'
import { type Layout, type Point, TALL, WIDE } from './layouts'
import { along, roadsOf } from './path'

const wideScreen = window.matchMedia('(min-width: 42rem)')
const subscribe = (l: () => void) => {
  wideScreen.addEventListener('change', l)
  return () => wideScreen.removeEventListener('change', l)
}
export const useLayout = () => (useSyncExternalStore(subscribe, () => wideScreen.matches) ? WIDE : TALL)

const at = ([x, y]: Point, l: Layout): CSSProperties => ({ left: `${(x / l.w) * 100}%`, top: `${(y / l.h) * 100}%` })

/** Vùng bạch tuộc đang đứng, giữ lại để khi quay về bản đồ nó vẫn ở đó. */
let standing = 0

export function WorldMap({ known, total, tag, locked }: { known: number; total: number; tag?: string; locked: boolean }) {
  const { lang, s } = useStrings()
  const f = useForgeStrings()
  const layout = useLayout()
  const roads = roadsOf(layout)
  const walker = useRef<HTMLDivElement>(null)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [layout])

  const visit = (e: MouseEvent, to: number) => {
    // Mở thẻ mới, hoặc máy tắt hiệu ứng chuyển động: để liên kết chạy như thường.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    // Chưa có giày thì bạch tuộc đứng yên, trang mở ra sẽ nói còn thiếu gì.
    if (locked && !REGIONS[to]!.ready) return
    const from = standing
    standing = to
    if (from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    e.preventDefault()
    cancelAnimationFrame(frame.current)
    const time = 800 + 250 * (Math.abs(to - from) - 1)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / time))
      const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
      Object.assign(walker.current!.style, at(along(roads, from, to, eased), layout))
      if (t < 1) frame.current = requestAnimationFrame(step)
      else window.location.hash = `#/place/${REGIONS[to]!.id}`
    }
    frame.current = requestAnimationFrame(step)
  }

  const road = roads.map((r) => `M${r.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`).join('')

  return (
    <nav className={`map ${layout === WIDE ? 'wide' : 'tall'}`} aria-label={s.mapLabel} style={{ aspectRatio: `${layout.w} / ${layout.h}`, '--unit': `calc(100cqw / ${layout.w})` } as CSSProperties}>
      <img src={layout.image} alt="" />
      <svg viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden="true">
        <path className="road-edge" d={road} />
        <path className="road" d={road} />
        {layout.spots.map(([x, y]) => <path key={x + y} className="cross" d={`M${x - 5} ${y - 4}l10 8m0-8l-10 8`} />)}
      </svg>
      <p className="map-title" style={at(layout.title, layout)}>{s.mapTitle}</p>
      {REGIONS.map((r, i) => (
        <a key={r.id} className="place" href={`#/place/${r.id}`} style={at(layout.spots[i]!, layout)} onClick={(e) => visit(e, i)}>
          <span className={`plaque region-${i + 1} ${locked && !r.ready ? 'locked-plaque' : ''}`}>
            <strong>{r.title[lang]}</strong>
            <span>{locked && !r.ready && <span className="lock" role="img" aria-label={f.lockedMark}><Pixel rows={LOCK} /></span>}{r.ready ? s.known(known, total) : r.place[lang]}</span>
            {r.ready && tag && <span className="here">{tag}</span>}
          </span>
        </a>
      ))}
      <div ref={walker} className="walker" style={at(layout.spots[standing]!, layout)}><Octopus standing /></div>
    </nav>
  )
}

/** Một góc của bản đồ, làm tranh đầu trang cho từng vùng. */
export function Scene({ region }: { region: number }) {
  const [x, y] = WIDE.spots[region]!
  // Phóng tranh lên 1,7 lần rồi kéo vùng này vào giữa, không để lộ ra ngoài mép giấy.
  return <div className="scene" aria-hidden="true"><img src={WIDE.image} alt="" style={{ '--x': x / WIDE.w, '--y': (y - 34) / WIDE.h } as CSSProperties} /></div>
}
