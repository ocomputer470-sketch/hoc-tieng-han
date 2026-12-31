import type { Answer, ProgressData, Writing } from './store'

/** Phần tiến độ đi theo tài khoản. `tool` không nằm ở đây: điện thoại viết tay, máy tính gõ phím. */
export type Shared = Omit<ProgressData, 'tool'>

const key = (x: Answer | Writing) => `${x.at}|${x.letterId}|${x.mode}`

/** Những mục có trong `list` mà `known` chưa có. */
function extra<T extends Answer | Writing>(list: T[], known: T[]): T[] {
  const keys = new Set(known.map(key))
  return list.filter((x) => !keys.has(key(x)))
}

// Trạng thái "đã thuộc" dựa vào những lần trả lời gần nhất nên phải xếp theo thời gian.
const joined = <T extends Answer | Writing>(mine: T[], added: T[]): T[] =>
  added.length ? [...mine, ...added].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)) : mine

/** Gộp tiến độ của hai máy: không mất lần học nào, ngôn ngữ và chủ đề lấy lần chọn mới nhất. Không có gì mới thì trả lại đúng `mine`. */
export function merge<T extends Shared>(mine: T, theirs: Shared): T {
  const more = missing(theirs, mine)
  if (!more) return mine
  return {
    ...mine,
    ...more.prefs,
    seen: [...mine.seen, ...more.seen],
    answers: joined(mine.answers, more.answers),
    writings: joined(mine.writings, more.writings),
  }
}

export interface Changes {
  prefs: Pick<Shared, 'lang' | 'theme' | 'prefsAt'> | null
  seen: string[]
  answers: Answer[]
  writings: Writing[]
}

/** Những gì `mine` có mà `theirs` còn thiếu, hoặc null nếu đã khớp. */
export function missing(mine: Shared, theirs: Shared): Changes | null {
  const changes: Changes = {
    prefs: mine.prefsAt > theirs.prefsAt ? { lang: mine.lang, theme: mine.theme, prefsAt: mine.prefsAt } : null,
    seen: mine.seen.filter((id) => !theirs.seen.includes(id)),
    answers: extra(mine.answers, theirs.answers),
    writings: extra(mine.writings, theirs.writings),
  }
  return changes.prefs || changes.seen.length || changes.answers.length || changes.writings.length ? changes : null
}
