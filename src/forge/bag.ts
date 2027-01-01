import { LETTERS } from '../content/letters'
import type { Letter } from '../content/types'
import { letterStatus } from '../progress/status'
import type { ForgeEvent, ProgressData } from '../progress/store'
import { BASICS, lettersIn, type Item } from './items'

const count = (log: ForgeEvent[], item: Item, kind: ForgeEvent['kind']) => log.filter((e) => e.item === item.id && e.kind === kind).length

export interface Stock {
  recipe: boolean
  /** Đã rèn ít nhất một lần */
  made: boolean
  /** Có bản dùng mãi */
  forever: boolean
  shiny: boolean
  /** Số món dùng một lần còn lại */
  left: number
}

export function stockOf(log: ForgeEvent[], item: Item): Stock {
  const made = count(log, item, 'made')
  const single = item.tier === 'common' || item.once === true
  return {
    recipe: item.tier === 'basic' || made > 0 || count(log, item, 'recipe') > 0,
    made: made > 0,
    forever: single ? count(log, item, 'fine') > 0 : made > 0,
    shiny: count(log, item, 'shiny') > 0,
    // Hai máy cùng dùng món cuối lúc mất mạng thì số lần dùng có thể nhiều hơn.
    left: single ? Math.max(0, made - count(log, item, 'used')) : 0,
  }
}

export const has = ({ forever, left }: Stock) => forever || left > 0

/** Các chữ còn thiếu để rèn món này. */
export const missingLetters = (data: ProgressData, item: Item): Letter[] => lettersIn(item).filter((l) => letterStatus(data, l.id) !== 'known')

/** Đủ giày, bản đồ và giỏ thì sang được vùng khác. */
export const canTravel = (log: ForgeEvent[]) => BASICS.every((i) => stockOf(log, i).made)

/** Chữ để ra câu hỏi: ưu tiên chữ đã thuộc, ít quá thì lấy cả chữ đang học. */
export function learned(data: ProgressData): Letter[] {
  const known = LETTERS.filter((l) => letterStatus(data, l.id) === 'known')
  return known.length >= 6 ? known : LETTERS.filter((l) => letterStatus(data, l.id) !== 'new')
}

/** Chữ hay sai: chưa thuộc, và sai từ 2 lần trong 6 lần trả lời gần nhất. */
export const weakLetters = (data: ProgressData): Letter[] =>
  LETTERS.filter((l) => letterStatus(data, l.id) !== 'known' && data.answers.filter((a) => a.letterId === l.id).slice(-6).filter((a) => !a.correct).length >= 2)
