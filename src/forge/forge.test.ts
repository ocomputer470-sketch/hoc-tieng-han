import { expect, test } from 'vitest'
import { LETTERS } from '../content/letters'
import { merge } from '../progress/merge'
import { letterStatus } from '../progress/status'
import { emptyProgress, type Answer, type ForgeEvent, type ProgressData } from '../progress/store'
import { STROKES } from '../writing/strokes'
import { makeAsks, QUIZ, type Exam } from './asks'
import { canTravel, learned, missingLetters, stockOf } from './bag'
import { DOOR, HARD_DOOR, ITEM_ICONS, LOCK, PEOPLE } from './icons'
import { BASICS, getItem, ITEMS, lettersIn } from './items'
import { rewards, SITES } from './sites'

const ev = (kind: ForgeEvent['kind'], item: string, minute = 0): ForgeEvent => ({ kind, item, at: `2027-01-01T00:${String(minute).padStart(2, '0')}:00.000Z` })
const right = (id: string): Answer[] => [1, 2, 3].map((s) => ({ letterId: id, mode: 'look', chosenId: id, correct: true, at: `2027-01-01T00:00:0${s}.000Z` }))
const knows = (chars: string): ProgressData => ({ ...emptyProgress(), answers: LETTERS.filter((l) => chars.includes(l.char)).flatMap((l) => right(l.id)) })
const scopeOf = (chars: string) => LETTERS.filter((l) => chars.includes(l.char))
const exam = (x: Partial<Exam>): Exam => ({ ...QUIZ.rare, scope: LETTERS, audible: true, tool: 'type', ...x })

test('17 món, 3 cơ bản, 11 thường, 3 hiếm, dùng đủ 24 chữ', () => {
  expect(new Set(ITEMS.map((i) => i.id)).size).toBe(17)
  expect(['basic', 'common', 'rare'].map((t) => ITEMS.filter((i) => i.tier === t).length)).toEqual([3, 11, 3])
  expect(new Set(ITEMS.flatMap(lettersIn).map((l) => l.id)).size).toBe(24)
  expect(new Set(BASICS.flatMap(lettersIn).map((l) => l.id)).size).toBe(9)
})

test('mọi công thức ngoài đồ cơ bản có đúng một nơi tìm, đúng vùng', () => {
  expect(SITES.flatMap((x) => x.gives).sort()).toEqual(ITEMS.filter((i) => i.tier !== 'basic').map((i) => i.id).sort())
  for (const site of SITES) {
    expect(site.need).toBeLessThanOrEqual(site.plan.length)
    for (const i of rewards(site)) expect([i.from, i.tier === 'rare']).toEqual([site.region, site.hard])
  }
})

test('món nào cũng có hình, mỗi hàng rộng bằng nhau', () => {
  expect(Object.keys(ITEM_ICONS).sort()).toEqual(ITEMS.map((i) => i.id).sort())
  for (const [id, rows] of Object.entries({ ...ITEM_ICONS, DOOR, HARD_DOOR, ...PEOPLE })) expect([id, rows.length, ...new Set(rows.map((r) => r.length))]).toEqual([id, 16, 16])
  expect(new Set(LOCK.map((r) => r.length)).size).toBe(1)
})

test('thiếu chữ nào thì chỉ ra chữ đó', () => {
  expect(missingLetters(knows('ㅈㅣ'), getItem('map')!).map((l) => l.char)).toEqual(['ㄷ', 'ㅗ'])
  expect(missingLetters(knows('ㅈㅣㄷㅗ'), getItem('map')!)).toEqual([])
})

test('đồ thường dùng một lần là hết, nâng cấp thì dùng mãi; thẻ bài hiếm vẫn dùng một lần', () => {
  const hoe = getItem('hoe')!
  expect(stockOf([], hoe)).toMatchObject({ recipe: false, made: false, left: 0 })
  const log = [ev('recipe', 'hoe'), ev('made', 'hoe', 1), ev('made', 'hoe', 2), ev('used', 'hoe', 3)]
  expect(stockOf(log, hoe)).toMatchObject({ recipe: true, made: true, forever: false, left: 1 })
  expect(stockOf([...log, ev('used', 'hoe', 4), ev('used', 'hoe', 5)], hoe).left).toBe(0)
  expect(stockOf([...log, ev('fine', 'hoe', 6)], hoe).forever).toBe(true)
  expect(stockOf([ev('made', 'card')], getItem('card')!)).toMatchObject({ forever: false, left: 1 })
  expect(stockOf([ev('made', 'bed')], getItem('bed')!)).toMatchObject({ forever: true })
})

test('đủ cả ba món cơ bản mới sang vùng khác được', () => {
  expect(canTravel([ev('made', 'shoes'), ev('made', 'map')])).toBe(false)
  expect(canTravel([ev('made', 'shoes'), ev('made', 'map'), ev('made', 'basket')])).toBe(true)
})

test('hai máy cùng rèn, cùng dùng lúc mất mạng thì gộp lại vẫn đủ', () => {
  const start = { ...emptyProgress(), forge: [ev('made', 'hoe')] }
  const pc = { ...start, forge: [...start.forge, ev('made', 'hoe', 1), ev('used', 'hoe', 2)] }
  const phone = { ...start, forge: [...start.forge, ev('made', 'hoe', 3)] }
  for (const both of [merge(pc, phone), merge(phone, pc)]) expect(stockOf(both.forge, getItem('hoe')!).left).toBe(2)
  expect(merge(pc, pc)).toBe(pc)
})

test('mỗi quiz đủ số câu, đáp án đúng nằm trong 4 lựa chọn khác nhau, không lặp câu', () => {
  for (const item of ITEMS)
    for (const { plan, hard } of [QUIZ[item.tier], QUIZ.rare])
      for (const tool of ['type', 'hand'] as const)
        for (let run = 0; run < 15; run++) {
          // Trường hợp ít chữ nhất khi chơi thật: 9 chữ của đồ cơ bản và các chữ của món này.
          const scope = item.tier === 'basic' ? lettersIn(item) : scopeOf(`ㄱㄷㅈㅂㄴㅜㅣㅗㅏ${lettersIn(item).map((l) => l.char).join('')}`)
          const asks = makeAsks(exam({ plan, hard, scope, focus: lettersIn(item), tool }))
          expect(asks).toHaveLength(plan.length)
          expect(new Set(asks.map((a) => a.id)).size).toBe(plan.length)
          for (const a of asks) {
            if (a.kind === 'type' || a.kind === 'draw') {
              if (a.kind === 'draw') expect(STROKES[a.letters[0]!.id]).toBeDefined()
              continue
            }
            expect(new Set(a.options).size).toBe(4)
            expect(a.options).toContain(a.answer)
            // Các âm tiết này đọc giống hệt âm tiết khác nên không được xuất hiện.
            for (const o of a.options) expect('쟈져죠쥬챠쳐쵸츄').not.toContain(o)
          }
          const focused = asks.filter((a) => a.letters.some((l) => lettersIn(item).includes(l))).length
          expect(focused).toBeGreaterThanOrEqual(Math.floor(plan.length / 3))
        }
})

test('quiz hiếm có 2 câu tự gõ hoặc tự viết, và tránh câu của 3 lượt gần nhất', () => {
  const avoid: string[] = []
  for (let run = 0; run < 4; run++) {
    const asks = makeAsks(exam({ focus: lettersIn(getItem('bed')!), avoid }))
    expect(asks.filter((a) => a.kind === 'type')).toHaveLength(2)
    expect(asks.filter((a) => avoid.includes(a.id))).toEqual([])
    avoid.push(...asks.map((a) => a.id))
  }
})

test('máy không có giọng Hàn thì không hỏi câu nghe', () => {
  for (const site of SITES) expect(makeAsks(exam({ ...site, audible: false })).filter((a) => a.kind === 'listen' || a.kind === 'hear')).toEqual([])
})

test('chỉ hỏi chữ đã học', () => {
  const data = { ...knows('ㄱㄴㅏ'), seen: ['v-o'] }
  expect(learned(data).map((l) => l.char).join('')).toBe('ㅏㅗㄱㄴ')
  const scope = learned(data)
  for (const a of makeAsks(exam({ scope }))) for (const l of a.letters) expect(letterStatus(data, l.id)).not.toBe('new')
})
