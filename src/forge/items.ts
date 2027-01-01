import { LETTERS } from '../content/letters'
import type { Letter, Localized } from '../content/types'
import { toJamo } from '../typing/keyboard'

export type Tier = 'basic' | 'common' | 'rare'

export interface Item {
  /** ID cố định. Kho đồ lưu theo ID này nên KHÔNG được đổi. */
  id: string
  /** Tên món, cũng là công thức: thuộc đủ các chữ trong tên thì rèn được */
  word: string
  tier: Tier
  name: Localized
  use: Localized
  /** Vùng có công thức. Đồ cơ bản có sẵn ở xưởng. */
  from?: 'first-sentences' | 'daily-life'
  /** Đồ hiếm nhưng dùng một lần */
  once?: true
}

const t = (vi: string, ko: string, en: string): Localized => ({ vi, ko, en })
const CAPITAL = 'first-sentences'
const CAVE = 'daily-life'

export const ITEMS: Item[] = [
  { id: 'shoes', word: '구두', tier: 'basic', name: t('giày', '구두', 'shoes'), use: t('Đi được ra khỏi vùng Bảng chữ cái.', '한글 지역 밖으로 나갈 수 있어요.', 'Lets you walk out of the Alphabet region.') },
  { id: 'map', word: '지도', tier: 'basic', name: t('bản đồ', '지도', 'map'), use: t('Chỉ đường và đánh dấu chữ bạn hay sai.', '길을 알려 주고 자주 틀리는 글자를 표시해요.', 'Shows the way and marks letters you often miss.') },
  { id: 'basket', word: '바구니', tier: 'basic', name: t('giỏ', '바구니', 'basket'), use: t('Đựng đồ thu thập được trên đường.', '길에서 모은 물건을 담아요.', 'Holds what you gather on the way.') },

  { id: 'ladder', word: '사다리', tier: 'common', from: CAPITAL, name: t('thang', '사다리', 'ladder'), use: t('Hái quả trên cao, leo trong hang.', '높은 곳의 열매를 따고 동굴에서 올라가요.', 'For picking high fruit and climbing in the cave.') },
  { id: 'tissue', word: '휴지', tier: 'common', from: CAPITAL, name: t('khăn giấy', '휴지', 'tissue'), use: t('Lau dọn khi giúp cư dân.', '주민을 도와 청소할 때 써요.', 'For cleaning up when you help residents.') },
  { id: 'wrap', word: '보자기', tier: 'common', from: CAPITAL, name: t('khăn gói', '보자기', 'wrapping cloth'), use: t('Gói hàng, gói quà cho cư dân.', '주민에게 줄 물건과 선물을 싸요.', 'For wrapping goods and gifts for residents.') },
  { id: 'board', word: '도마', tier: 'common', from: CAVE, name: t('thớt', '도마', 'cutting board'), use: t('Sơ chế đồ ăn.', '음식 재료를 손질해요.', 'For preparing food.') },
  { id: 'hoe', word: '호미', tier: 'common', from: CAVE, name: t('cuốc tay', '호미', 'hand hoe'), use: t('Đào củ, nhổ rau.', '뿌리채소를 캐고 나물을 뽑아요.', 'For digging roots and pulling greens.') },
  { id: 'colander', word: '소쿠리', tier: 'common', from: CAVE, name: t('rổ tre', '소쿠리', 'bamboo tray'), use: t('Rửa và phơi nguyên liệu.', '재료를 씻고 말려요.', 'For washing and drying ingredients.') },
  { id: 'gourd', word: '바가지', tier: 'common', from: CAVE, name: t('gáo', '바가지', 'gourd dipper'), use: t('Múc nước.', '물을 떠요.', 'For scooping water.') },
  { id: 'hairpin', word: '비녀', tier: 'common', from: CAVE, name: t('trâm cài tóc', '비녀', 'hairpin'), use: t('Làm quà cho cư dân Đế đô.', '황제의 도읍 주민에게 선물해요.', 'A gift for residents of the Capital.') },
  { id: 'stamp', word: '우표', tier: 'common', from: CAVE, name: t('tem', '우표', 'stamp'), use: t('Gửi thư cho các Elf.', '엘프에게 편지를 보내요.', 'For sending letters to the Elves.') },
  { id: 'cutter', word: '커터', tier: 'common', from: CAVE, name: t('dao rọc giấy', '커터', 'paper cutter'), use: t('Rọc giấy, mở bưu kiện.', '종이를 자르고 소포를 열어요.', 'For cutting paper and opening parcels.') },
  { id: 'cart', word: '마차', tier: 'common', from: CAVE, name: t('xe ngựa', '마차', 'horse cart'), use: t('Chở một chuyến hàng ở Chợ đêm.', '야시장에서 짐을 한 번 날라요.', 'Hauls one load at the Night Market.') },

  { id: 'card', word: '카드', tier: 'rare', from: CAVE, once: true, name: t('thẻ bài', '카드', 'card'), use: t('Đổi một câu khó lấy câu khác, khi làm trắc nghiệm, mở cửa hang hoặc giúp cư dân.', '퀴즈를 풀거나 동굴 문을 열거나 주민을 도울 때 어려운 문제 하나를 바꿔요.', 'Swaps one hard question in quizzes, at cave doors and for residents.') },
  { id: 'pencil', word: '샤프', tier: 'rare', from: CAVE, name: t('bút của vua Elf', '엘프 왕의 샤프', 'the Elf King’s pencil'), use: t('Hiện một nét mẫu khi bạn tự viết.', '혼자 쓸 때 획 하나를 보여 줘요.', 'Shows one stroke when you write from memory.') },
  { id: 'bed', word: '요', tier: 'rare', from: CAVE, name: t('nệm trải', '요', 'floor mattress'), use: t('Nghỉ giữa bài trắc nghiệm, lần sau làm tiếp câu đang dở.', '퀴즈 중간에 쉬고 다음에 이어서 풀어요.', 'Rest during a quiz and pick it up again later.') },
]

export const TIERS: Tier[] = ['basic', 'common', 'rare']
export const BASICS = ITEMS.filter((i) => i.tier === 'basic')
export const getItem = (id: string | undefined) => ITEMS.find((i) => i.id === id)

const byChar = new Map(LETTERS.map((l) => [l.char, l]))

/** Nguyên liệu: các chữ khác nhau trong tên món, theo thứ tự xuất hiện. */
export const lettersIn = (item: Item): Letter[] =>
  [...new Set(toJamo(item.word))].map((c) => {
    const letter = byChar.get(c)
    if (!letter) throw new Error(`Chưa có bài cho chữ ${c} trong ${item.word}`)
    return letter
  })
