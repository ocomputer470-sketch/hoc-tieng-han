import type { Layout, Point } from './layouts'

/** Đường cong mềm đi qua tất cả các điểm (Catmull-Rom). */
export function curve(points: Point[], steps = 20): Point[] {
  const at = (k: number) => points[Math.max(0, Math.min(points.length - 1, k))]!
  const out: Point[] = []
  for (let k = 0; k < points.length - 1; k++) {
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)]
    for (let i = 0; i < steps; i++) {
      const t = i / steps
      const on = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t ** 2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)
      out.push([on(0), on(1)])
    }
  }
  return [...out, at(points.length - 1)]
}

/** Các chặng đường, chặng i nối vùng i với vùng i + 1. */
export const roadsOf = ({ spots, bends }: Layout): Point[][] => bends.map((b, i) => curve([spots[i]!, ...b, spots[i + 1]!]))

/** Vị trí khi đi được phần t (từ 0 đến 1) của quãng đường giữa hai vùng, kể cả đi lùi. */
export function along(roads: Point[][], from: number, to: number, t: number): Point {
  const legs = Math.abs(to - from)
  const done = t * legs
  const k = Math.min(legs - 1, Math.floor(done))
  const back = to < from
  const road = roads[back ? from - k - 1 : from + k]!
  const f = back ? 1 - (done - k) : done - k
  return road[Math.round(f * (road.length - 1))]!
}
