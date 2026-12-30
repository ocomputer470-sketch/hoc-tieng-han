import { useRef, useState, type PointerEvent } from 'react'
import { toPath, type Point, type Stroke } from './strokes'

/** Mỗi nét mẫu chạy trong bấy nhiêu giây, khớp với animation `draw` trong styles.css. */
const DEMO_STEP = 0.85

function Guide({ stroke, number }: { stroke: Stroke; number: number }) {
  const [x, y] = stroke[0]!
  const end = stroke[stroke.length - 1]!
  // Vòng tròn khép về chỗ cũ, nên đặt mũi tên ở đoạn đầu để thấy chiều đi.
  const loop = Math.hypot(end[0] - x, end[1] - y) < 1
  const at = loop ? 10 : stroke.length - 1
  const [tx, ty] = stroke[at]!
  const [fx, fy] = stroke[at - 1]!
  const angle = (Math.atan2(ty - fy, tx - fx) * 180) / Math.PI
  return (
    <g>
      <path className="guide" d={toPath(stroke)} />
      <polygon className="arrow" points="3,0 -4,-4 -4,4" transform={`translate(${tx} ${ty}) rotate(${angle})`} />
      <circle className="dot" cx={x} cy={y} r="5" />
      <text className="dot-number" x={x} y={y}>{number}</text>
    </g>
  )
}

/** Khung vẽ. Chỉ hiện và thu nét, việc chấm do trang Write quyết định. */
export function WritingPad(props: {
  label: string
  strokes: Stroke[]
  /** Số nét đã viết đúng */
  done: number
  /** Chữ mờ của cả chữ */
  ghost: boolean
  /** Nét đang chờ: hiện cả nét, chỉ chấm bắt đầu, hay không hiện gì */
  hint: 'stroke' | 'dot' | 'none'
  missed: Stroke | null
  demo: boolean
  onDemoEnd(): void
  onStart(): void
  onStroke(stroke: Stroke): void
}) {
  const { label, strokes, done, ghost, hint, missed, demo, onDemoEnd, onStart, onStroke } = props
  const [drawing, setDrawing] = useState<Point[]>([])
  const points = useRef<Point[]>([])
  const pointer = useRef<number | null>(null)
  const next = strokes[done]
  const locked = demo || !next

  const at = (e: PointerEvent<SVGSVGElement>): Point => {
    const ctm = e.currentTarget.getScreenCTM()!
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    return [p.x, p.y]
  }
  const add = (p: Point) => setDrawing((points.current = [...points.current, p]))
  const clear = () => {
    pointer.current = null
    setDrawing((points.current = []))
  }

  return (
    <svg
      className={locked ? 'pad locked' : 'pad'}
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      // Không cho trình duyệt bôi đen hay kéo thả chữ, vì như vậy nét đang vẽ bị hủy.
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        // Chỉ theo một ngón tay, bỏ qua lòng bàn tay chạm vào sau.
        if (locked || pointer.current !== null || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        pointer.current = e.pointerId
        onStart()
        add(at(e))
      }}
      onPointerMove={(e) => {
        if (e.pointerId === pointer.current) add(at(e))
      }}
      onPointerUp={(e) => {
        if (e.pointerId !== pointer.current) return
        const stroke = [...points.current, at(e)]
        clear()
        onStroke(stroke)
      }}
      onLostPointerCapture={(e) => {
        // Khung bị ẩn khi đang vẽ dở (đổi sang gõ phím) thì bỏ nét đó, lần sau vẫn vẽ được.
        if (e.pointerId === pointer.current) clear()
      }}
      onPointerCancel={(e) => {
        if (e.pointerId === pointer.current) clear()
      }}
    >
      <path className="grid" d="M50 0V100M0 50H100" />
      {(ghost || demo) && strokes.map((s, i) => <path key={i} className="ghost" d={toPath(s)} />)}
      {demo ? (
        strokes.map((s, i) => (
          <path
            key={i}
            className="demo"
            pathLength={1}
            d={toPath(s)}
            style={{ animationDelay: `${i * DEMO_STEP}s` }}
            onAnimationEnd={i === strokes.length - 1 ? onDemoEnd : undefined}
          />
        ))
      ) : (
        <>
          {next && hint === 'stroke' && <path className="target" d={toPath(next)} />}
          {strokes.slice(0, done).map((s, i) => <path key={i} className="ink" d={toPath(s)} />)}
          {missed && <path className="missed-stroke" d={toPath(missed)} />}
          {next && hint === 'stroke' && <Guide stroke={next} number={done + 1} />}
          {next && hint === 'dot' && <circle className="dot" cx={next[0]![0]} cy={next[0]![1]} r="4" />}
          {drawing.length > 0 && <path className="drawing" d={toPath(drawing)} />}
        </>
      )}
    </svg>
  )
}

/** Dãy hình nhỏ: mỗi hình thêm một nét, nét mới được tô màu. */
export function StrokeOrder({ title, strokes, done, strokeLabel }: { title: string; strokes: Stroke[]; done: number; strokeLabel(i: number): string }) {
  return (
    <div className="order">
      <h2>{title}</h2>
      <ol>
        {strokes.map((_, i) => (
          <li key={i} className={i === done ? 'now' : undefined}>
            <svg viewBox="0 0 100 100" role="img" aria-label={strokeLabel(i + 1)}>
              {strokes.map((s, j) => (
                <path key={j} className={j === i ? 'this' : j < i ? 'past' : undefined} d={toPath(s)} />
              ))}
            </svg>
          </li>
        ))}
      </ol>
    </div>
  )
}
