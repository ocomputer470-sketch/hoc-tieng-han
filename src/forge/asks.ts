import { LETTERS } from '../content/letters'
import type { Letter } from '../content/types'
import type { Tool } from '../progress/store'
import { shuffle } from '../quiz/quiz'
import { compose } from '../typing/keyboard'
import type { Tier } from './items'

/**
 * look: nhìn chữ chọn âm · listen: nghe âm chọn chữ · blend: ghép âm tiết · hear: nghe âm tiết
 * type: tự gõ âm tiết · draw: tự viết chữ
 */
export type AskKind = 'look' | 'listen' | 'blend' | 'hear' | 'type' | 'draw'
/** make là tự gõ hoặc tự viết, tùy cách tập của người học */
export type PlanKind = Exclude<AskKind, 'type' | 'draw'> | 'make'

export interface Ask {
  /** Để không hỏi lại cùng một câu */
  id: string
  kind: AskKind
  /** Chữ hoặc âm tiết đúng */
  answer: string
  /** Các chữ câu này hỏi tới */
  letters: Letter[]
  options: string[]
}

export const QUIZ: Record<Tier, { plan: PlanKind[]; need: number; hard: boolean }> = {
  basic: { plan: ['look', 'listen', 'look', 'listen', 'look'], need: 5, hard: false },
  common: { plan: ['look', 'listen', 'blend', 'blend', 'look', 'listen'], need: 5, hard: false },
  rare: { plan: ['hear', 'blend', 'hear', 'make', 'hear', 'blend', 'make', 'hear', 'listen', 'look'], need: 9, hard: true },
}

// Các chữ dễ nhầm với nhau, gần nhất đứng trước.
const CLOSE: Record<string, string> = {
  ㅏ: 'ㅑㅓ', ㅑ: 'ㅏㅕ', ㅓ: 'ㅕㅗㅏ', ㅕ: 'ㅓㅛㅑ', ㅗ: 'ㅛㅓㅜ', ㅛ: 'ㅗㅕㅠ', ㅜ: 'ㅠㅡㅗ', ㅠ: 'ㅜㅛㅡ', ㅡ: 'ㅜㅣㅓ', ㅣ: 'ㅡㅓ',
  ㄱ: 'ㅋㄴ', ㅋ: 'ㄱㅌ', ㄴ: 'ㄹㄷㅁ', ㄷ: 'ㅌㄴㄹ', ㄹ: 'ㄴㄷ', ㅌ: 'ㄷㅋㅍ', ㅁ: 'ㅂㄴㅇ', ㅂ: 'ㅍㅁ', ㅍ: 'ㅂㅌㅎ', ㅅ: 'ㅈㅊ', ㅈ: 'ㅊㅅ', ㅊ: 'ㅈㅅ', ㅇ: 'ㅎㅁ', ㅎ: 'ㅇㅍ',
}

/** 자 và 쟈, 차 và 챠 đọc giống hệt nhau trong tiếng Hàn, nên không dùng ㅈ ㅊ với ㅑ ㅕ ㅛ ㅠ. */
const clear = (c: string, v: string) => !('ㅈㅊ'.includes(c) && 'ㅑㅕㅛㅠ'.includes(v))

type Random = () => number

/** Đáp án sai cho một chữ: câu khó lấy chữ dễ nhầm trước, câu dễ lấy chữ trong phạm vi đã học trước. */
function decoys(letter: Letter, scope: Letter[], hard: boolean, random: Random): string[] {
  const rest = shuffle(LETTERS.filter((l) => l.kind === letter.kind && l.id !== letter.id), random)
  const near = CLOSE[letter.char]!
  const rank = (l: Letter) => (hard ? (near.includes(l.char) ? near.indexOf(l.char) : 9) : scope.includes(l) ? 0 : 1)
  return rest.sort((a, b) => rank(a) - rank(b)).map((l) => l.char)
}

function build(kind: AskKind, letters: Letter[], scope: Letter[], hard: boolean, random: Random): Ask {
  const answer = compose(letters.map((l) => l.char))
  const ask = { id: `${kind}:${answer}`, kind, answer, letters }
  if (kind === 'type' || kind === 'draw') return { ...ask, options: [] }
  const [c, v] = letters as [Letter, Letter?]
  const cs = decoys(c, scope, hard, random)
  if (!v) return { ...ask, options: shuffle([answer, ...cs.slice(0, 3)], random) }
  const vs = decoys(v, scope, hard, random)
  // Mỗi đáp án sai lệch phụ âm, lệch nguyên âm hoặc lệch cả hai, để phải nghe cả hai phần.
  const wrong = [[c.char, vs[0]!], [cs[0]!, v.char], [cs[0]!, vs[0]!], [c.char, vs[1]!], [cs[1]!, v.char], [c.char, vs[2]!], [cs[2]!, v.char]] as const
  return { ...ask, options: shuffle([answer, ...wrong.filter(([a, b]) => clear(a, b)).slice(0, 3).map((x) => compose([...x]))], random) }
}

export interface Exam {
  plan: PlanKind[]
  hard: boolean
  /** Các chữ được hỏi */
  scope: Letter[]
  /** Khoảng một nửa số câu hỏi về các chữ này */
  focus?: Letter[]
  /** false khi máy không có giọng Hàn */
  audible: boolean
  tool: Tool
  /** Các câu nên tránh, câu vừa gặp đứng cuối */
  avoid?: string[]
}

export function makeAsks({ plan, hard, scope, focus = [], audible, tool, avoid = [] }: Exam, random: Random = Math.random): Ask[] {
  const all = [...new Set([...focus, ...scope])]
  const used = new Set<string>()
  const age = new Map(avoid.map((id, i) => [id, i + 1]))

  const candidates = (kind: AskKind): Letter[][] => {
    if (kind === 'look' || kind === 'listen' || kind === 'draw') return all.map((l) => [l])
    const [cs, vs] = [all.filter((l) => l.kind === 'consonant'), all.filter((l) => l.kind === 'vowel')]
    return cs.flatMap((c) => vs.filter((v) => clear(c.char, v.char)).map((v) => [c, v]))
  }
  const pick = (kind: AskKind, inFocus: boolean): Ask | undefined => {
    const open = shuffle(candidates(kind), random)
      .map((letters) => ({ letters, id: `${kind}:${compose(letters.map((l) => l.char))}` }))
      .filter((x) => !used.has(x.id))
    // Câu chưa gặp gần đây trước, rồi tới câu đúng phần cần hỏi.
    const cost = (x: (typeof open)[number]) => (age.get(x.id) ?? 0) * 2 + (focus.length > 0 && x.letters.some((l) => focus.includes(l)) !== inFocus ? 1 : 0)
    const best = open.sort((a, b) => cost(a) - cost(b))[0]
    return best && build(kind, best.letters, scope, hard, random)
  }

  const silent: Partial<Record<AskKind, AskKind>> = audible ? {} : { listen: 'look', hear: 'blend' }
  const turns = shuffle(plan.map((_, i) => i < Math.ceil(plan.length / 2)), random)
  const asks: Ask[] = []
  shuffle(plan, random).forEach((planned, i) => {
    const wanted = planned === 'make' ? (tool === 'type' ? 'type' : 'draw') : planned
    const kind = silent[wanted] ?? wanted
    // Mới học ít chữ thì một dạng có thể hết câu, khi đó đổi sang dạng khác.
    const ask = [kind, 'blend' as const, 'look' as const, ...(audible ? (['listen', 'hear'] as const) : [])].reduce<Ask | undefined>((a, k) => a ?? pick(k, turns[i]!), undefined)
    if (!ask) return
    used.add(ask.id)
    asks.push(ask)
  })
  // Hết sạch câu khác nhau thì mới lặp lại.
  const different = asks.length
  while (different > 0 && asks.length < plan.length) asks.push(asks[asks.length - different]!)
  return asks
}
