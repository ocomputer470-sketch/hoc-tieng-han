import type { Point, Stroke } from './strokes'

/** trace: tô theo chữ mờ. free: tự viết, không có mẫu nên chấm vị trí rộng tay hơn. */
export type WriteMode = 'trace' | 'free'

export type Miss =
  | 'order' // đúng một nét của chữ, nhưng chưa tới lượt
  | 'reversed' // đúng nét, ngược chiều
  | 'joined' // viết liền hai nét
  | 'open' // vòng tròn chưa khép
  | 'short'
  | 'long'
  | 'left' | 'right' | 'high' | 'low' // đúng hình nhưng lệch chỗ
  | 'shape'

export type Grade = { ok: true } | { ok: false; miss: Miss }

/** Khoảng cách trung bình cho phép giữa nét vẽ và nét mẫu, trong khung 100×100. */
const PLACE_LIMIT: Record<WriteMode, number> = { trace: 11, free: 19 }
/** Sai lệch hình dáng cho phép, tính theo độ dài nét. */
const SHAPE_LIMIT = 0.15
const SAMPLES = 32

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const mean = (ns: number[]) => ns.reduce((a, b) => a + b, 0) / ns.length

export const lengthOf = (s: Stroke) => s.slice(1).reduce((sum, p, i) => sum + dist(s[i]!, p), 0)

/** Bỏ các điểm quá sát nhau, để tay run không làm nét dài ra. */
function steady(s: Stroke): Stroke {
  const out: Point[] = [s[0]!]
  for (const p of s) if (dist(p, out[out.length - 1]!) >= 5) out.push(p)
  return [...out, s[s.length - 1]!]
}

/** Chia nét thành các điểm cách đều nhau, để tốc độ tay không ảnh hưởng kết quả. */
function resample(s: Stroke): Point[] {
  const step = lengthOf(s) / (SAMPLES - 1)
  const out: Point[] = [s[0]!]
  let walked = 0
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1]!
    const b = s[i]!
    const d = dist(a, b)
    while (d > 0 && out.length < SAMPLES - 1 && walked + d >= out.length * step) {
      const t = (out.length * step - walked) / d
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
    walked += d
  }
  while (out.length < SAMPLES) out.push(s[s.length - 1]!)
  return out
}

const center = (s: Point[]): Point => [mean(s.map((p) => p[0])), mean(s.map((p) => p[1]))]
const gap = (a: Point[], b: Point[]) => mean(a.map((p, i) => dist(p, b[i]!)))
const isLoop = (s: Stroke) => dist(s[0]!, s[s.length - 1]!) < 1

/** Độ cong: điểm xa nhất so với đường thẳng nối hai đầu, tính theo độ dài nét. */
function bend(s: Point[]): number {
  const a = s[0]!
  const b = s[s.length - 1]!
  const chord = dist(a, b) || 1
  return Math.max(...s.map((p) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / chord)) / lengthOf(s)
}

/** Góc lệch giữa hướng đi của hai nét, tính bằng độ */
function turn(a: Stroke, b: Stroke): number {
  const heading = (s: Stroke) => Math.atan2(s[s.length - 1]![1] - s[0]![1], s[s.length - 1]![0] - s[0]![0])
  const d = Math.abs(heading(a) - heading(b)) % (2 * Math.PI)
  return (Math.min(d, 2 * Math.PI - d) * 180) / Math.PI
}

interface Match {
  place: number
  sameShape: boolean
  /** Tâm nét vẽ lệch bao nhiêu so với mẫu */
  dx: number
  dy: number
}

function compare(drawn: Stroke, target: Stroke): Match {
  const t = resample(target)
  const d = resample(drawn)
  const [tx, ty] = center(t)
  const [dcx, dcy] = center(d)
  const dx = dcx - tx
  const dy = dcy - ty
  // Vòng tròn: bắt đầu ở đâu cũng được, chỉ xét chiều và hình.
  const candidates = isLoop(target) ? d.map((_, k) => [...d.slice(k), ...d.slice(0, k)]) : [d]
  const best = candidates.reduce((a, b) => (gap(b, t) < gap(a, t) ? b : a))
  const centered = best.map(([x, y]) => [x - dx, y - dy] as const)
  const sameBend = isLoop(target) || Math.abs(bend(d) - bend(t)) < 0.17
  return { place: gap(best, t), sameShape: sameBend && gap(centered, t) <= SHAPE_LIMIT * lengthOf(target), dx, dy }
}

/** Chấm một nét vừa vẽ. `next` là số thứ tự nét đang chờ viết. */
export function gradeStroke(raw: Stroke, strokes: Stroke[], next: number, mode: WriteMode): Grade {
  const drawn = steady(raw)
  const target = strokes[next]!
  const limit = PLACE_LIMIT[mode]
  const no = (miss: Miss): Grade => ({ ok: false, miss })
  const length = lengthOf(drawn)
  if (length < 6) return no('short')

  const fits = (s: Stroke) => {
    const m = compare(drawn, s)
    const ratio = length / lengthOf(s)
    return m.sameShape && m.place <= limit && ratio > 0.6 && ratio < 1.6 ? m.place : Infinity
  }
  const flip = (s: Stroke) => [...s].reverse()

  if (isLoop(target)) {
    const size = lengthOf(target) / Math.PI
    if (length > lengthOf(target) * 0.4 && dist(drawn[0]!, drawn[drawn.length - 1]!) > size * 0.4 && bend(resample(drawn)) > 0.1) return no('open')
  }

  const own = fits(target)
  const later = strokes.slice(next + 1)
  const other = Math.min(Infinity, ...later.flatMap((s) => [fits(s), fits(flip(s))]))
  // Các nét song song nằm gần nhau, nên chỉ báo sai thứ tự khi nét kia khớp hơn hẳn.
  if (other < own * 0.6) return no('order')
  if (own < Infinity) return { ok: true }
  if (fits(flip(target)) < Infinity) return no('reversed')
  if (later[0] && fits([...target, ...later[0]]) < Infinity) return no('joined')

  const { sameShape, dx, dy } = compare(drawn, target)
  // Lệch hướng hẳn (ngang thành dọc) thì đó là lỗi chính, đừng nói chuyện dài ngắn.
  if (!isLoop(target) && turn(drawn, target) > 45 && turn(drawn, target) < 135) return no('shape')
  const ratio = length / lengthOf(target)
  if (ratio <= 0.6) return no('short')
  if (ratio >= 1.6) return no('long')
  if (!sameShape) return no(compare(drawn, flip(target)).sameShape ? 'reversed' : 'shape')
  if (Math.abs(dx) > Math.abs(dy)) return no(dx < 0 ? 'left' : 'right')
  return no(dy < 0 ? 'high' : 'low')
}
