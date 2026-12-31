import tall from './tall.webp'
import wide from './wide.webp'

export type Point = [x: number, y: number]

/**
 * Ảnh nền chỉ là tranh. Điểm bấm, tên vùng và đường đi nằm ở đây, nên thay tranh khác chỉ cần sửa file này.
 * Tọa độ tính theo khung w × h. spots theo đúng thứ tự của REGIONS.
 * bends[i] là các điểm uốn của đường đi từ vùng i sang vùng i + 1.
 */
export interface Layout {
  image: string
  w: number
  h: number
  title: Point
  spots: Point[]
  bends: Point[][]
}

export const WIDE: Layout = {
  image: wide,
  w: 960,
  h: 660,
  title: [186, 556],
  spots: [[214, 226], [420, 196], [640, 186], [820, 316], [604, 372], [784, 536], [420, 540]],
  bends: [
    [[290, 262], [330, 226]],
    [[500, 222], [560, 196]],
    [[722, 196], [752, 236], [738, 300]],
    [[770, 352], [724, 392], [680, 388]],
    [[540, 420], [520, 462], [600, 478], [690, 520]],
    [[690, 566], [610, 590], [530, 560]],
  ],
}

export const TALL: Layout = {
  image: tall,
  w: 390,
  h: 960,
  title: [195, 92],
  spots: [[108, 238], [284, 262], [284, 432], [106, 424], [106, 598], [284, 620], [152, 806]],
  bends: [
    [[160, 262], [214, 250]],
    [[344, 268], [366, 330], [340, 420]],
    [[226, 452], [176, 432]],
    [[40, 440], [28, 520], [46, 590]],
    [[166, 622], [220, 612]],
    [[344, 640], [356, 716], [290, 770], [226, 812]],
  ],
}
