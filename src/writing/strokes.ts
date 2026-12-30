/** Nét mẫu của 24 chữ, vẽ trong khung 100×100. Thứ tự nét và chiều nét là thứ tự viết chuẩn. */
export type Point = readonly [x: number, y: number]
export type Stroke = readonly Point[]

const line = (x1: number, y1: number, x2: number, y2: number): Stroke => [[x1, y1], [x2, y2]]

/** Đường cong nhẹ, c là điểm kéo cong. */
const curve = ([ax, ay]: Point, [cx, cy]: Point, [bx, by]: Point): Stroke =>
  Array.from({ length: 13 }, (_, i) => {
    const t = i / 12
    const u = 1 - t
    return [u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by] as const
  })

/** Vòng tròn bắt đầu từ trên đỉnh, đi ngược chiều kim đồng hồ. */
const circle = (cx: number, cy: number, r: number): Stroke =>
  Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * 2 * Math.PI
    return [cx - r * Math.sin(a), cy - r * Math.cos(a)] as const
  })

export const STROKES: Record<string, Stroke[]> = {
  'v-a': [line(42, 10, 42, 90), line(42, 50, 74, 50)],
  'v-ya': [line(42, 10, 42, 90), line(42, 36, 74, 36), line(42, 62, 74, 62)],
  'v-eo': [line(26, 50, 58, 50), line(58, 10, 58, 90)],
  'v-yeo': [line(26, 36, 58, 36), line(26, 62, 58, 62), line(58, 10, 58, 90)],
  'v-o': [line(50, 28, 50, 66), line(12, 66, 88, 66)],
  'v-yo': [line(35, 28, 35, 66), line(65, 28, 65, 66), line(12, 66, 88, 66)],
  'v-u': [line(12, 36, 88, 36), line(50, 36, 50, 78)],
  'v-yu': [line(12, 36, 88, 36), line(35, 36, 35, 78), line(65, 36, 65, 78)],
  'v-eu': [line(12, 50, 88, 50)],
  'v-i': [line(50, 10, 50, 90)],

  'c-giyeok': [[[22, 22], [76, 22], [76, 82]]],
  'c-nieun': [[[24, 18], [24, 78], [80, 78]]],
  'c-digeut': [line(22, 22, 78, 22), [[24, 22], [24, 78], [80, 78]]],
  'c-rieul': [[[22, 18], [76, 18], [76, 49]], line(24, 49, 76, 49), [[24, 49], [24, 82], [80, 82]]],
  'c-mieum': [line(24, 22, 24, 80), [[24, 22], [76, 22], [76, 80]], line(24, 80, 76, 80)],
  'c-bieup': [line(26, 16, 26, 82), line(74, 16, 74, 82), line(26, 48, 74, 48), line(26, 82, 74, 82)],
  'c-siot': [curve([50, 16], [46, 58], [18, 82]), curve([45, 42], [56, 66], [82, 82])],
  'c-ieung': [circle(50, 50, 33)],
  'c-jieut': [[[20, 22], ...curve([78, 22], [62, 64], [20, 84])], curve([57, 56], [66, 74], [84, 84])],
  'c-chieut': [line(36, 12, 64, 12), [[20, 32], ...curve([78, 32], [62, 70], [20, 88])], curve([57, 63], [66, 79], [84, 88])],
  'c-kieuk': [[[22, 20], [76, 20], [76, 84]], line(22, 51, 76, 51)],
  'c-tieut': [line(22, 18, 78, 18), line(24, 49, 76, 49), [[24, 18], [24, 82], [80, 82]]],
  'c-pieup': [line(16, 20, 84, 20), line(36, 20, 36, 78), line(64, 20, 64, 78), line(14, 78, 86, 78)],
  'c-hieut': [line(38, 10, 62, 10), line(18, 30, 82, 30), circle(50, 66, 21)],
}

/**
 * ㅈ và ㅊ: sách Hàn viết nét ngang và nét xiên trái liền một nét, nhưng nhiều người nhấc bút ở giữa.
 * Cả hai cách đều được chấm đúng. Đây là cách viết tách nét.
 */
export const SPLIT_STROKES: Record<string, Stroke[]> = {
  'c-jieut': [line(20, 22, 78, 22), curve([64, 22], [56, 62], [20, 84]), curve([57, 56], [66, 74], [84, 84])],
  'c-chieut': [line(36, 12, 64, 12), line(20, 32, 78, 32), curve([64, 32], [56, 68], [20, 88]), curve([57, 63], [66, 79], [84, 88])],
}

export const toPath = (points: Stroke) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
