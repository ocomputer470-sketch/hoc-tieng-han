import type { Localized } from '../content/types'
import type { ForgeEvent } from '../progress/store'
import type { PlanKind } from './asks'
import { stockOf } from './bag'
import { getItem, type Item } from './items'

/** Nơi tìm công thức: cửa ở Hang pha lê hoặc yêu cầu của cư dân Đế đô. */
export interface Site {
  /** ID nằm trong đường dẫn */
  id: string
  region: 'first-sentences' | 'daily-life'
  icon: 'door' | 'hard-door' | 'roofer' | 'granny' | 'seller'
  tint?: string
  title: Localized
  story: Localized
  thanks: Localized
  plan: PlanKind[]
  need: number
  hard: boolean
  gives: string[]
}

const t = (vi: string, ko: string, en: string): Localized => ({ vi, ko, en })
const CAPITAL = 'first-sentences'
const CAVE = 'daily-life'
const opened = t('Cửa mở rồi! Bên trong có công thức.', '문이 열렸어요! 안에 제작법이 있어요.', 'The door is open! There are recipes inside.')

const request = { region: CAPITAL, need: 4, hard: false } as const
const door = { region: CAVE, icon: 'door', need: 5, hard: false, thanks: opened } as const
const hardDoor = { region: CAVE, icon: 'hard-door', need: 7, hard: true, thanks: opened } as const

export const SITES: Site[] = [
  {
    ...request, id: 'roofer', icon: 'roofer', tint: '#4bb4e6', gives: ['ladder'], plan: ['look', 'look', 'blend', 'look', 'blend'],
    title: t('Chú thợ lợp mái', '지붕 고치는 아저씨', 'The roofer'),
    story: t('Các viên ngói có ghi chữ mà chú không đọc được. Bạn đọc giúp chú nhé.', '기와에 글자가 적혀 있는데 아저씨가 읽지 못해요. 대신 읽어 주세요.', 'The tiles have letters the roofer can’t read. Read them out.'),
    thanks: t('Mái nhà xong rồi! Chú tặng bạn công thức làm thang.', '지붕을 다 고쳤어요! 사다리 제작법을 줄게요.', 'The roof is done! Here is the recipe for a ladder.'),
  },
  {
    ...request, id: 'teahouse', icon: 'granny', tint: '#e4573d', gives: ['tissue'], plan: ['listen', 'listen', 'look', 'listen', 'look'],
    title: t('Bà chủ quán trà', '찻집 할머니', 'The teahouse owner'),
    story: t('Quán đông nên bà nghe không rõ khách gọi gì. Bạn nghe giúp bà nhé.', '손님이 많아서 할머니가 주문을 잘 못 들어요. 대신 들어 주세요.', 'It is busy and the owner can’t hear the orders. Listen for her.'),
    thanks: t('Khách nào cũng có trà! Bà tặng bạn công thức khăn giấy.', '모두 차를 받았어요! 휴지 제작법을 줄게요.', 'Everyone has tea! Here is the recipe for tissue.'),
  },
  {
    ...request, id: 'cloth-seller', icon: 'seller', tint: '#c79bf2', gives: ['wrap'], plan: ['blend', 'listen', 'blend', 'look', 'blend'],
    title: t('Người bán vải', '옷감 장수', 'The cloth seller'),
    story: t('Nhãn vải bị rách, phụ âm một nơi, nguyên âm một nẻo. Bạn ghép lại giúp nhé.', '옷감 이름표가 찢어져 자음과 모음이 흩어졌어요. 다시 맞춰 주세요.', 'The labels are torn into consonants and vowels. Put them back together.'),
    thanks: t('Nhãn nào cũng đọc được rồi! Tặng bạn công thức khăn gói.', '이름표를 모두 읽을 수 있어요! 보자기 제작법을 줄게요.', 'Every label reads again! Here is the recipe for a wrapping cloth.'),
  },

  {
    ...door, id: 'blue-door', tint: '#5fdcec', gives: ['board', 'hoe'], plan: ['look', 'look', 'look', 'look', 'look', 'look'],
    title: t('Cửa xanh', '푸른 문', 'Blue door'),
    story: t('Chữ khắc trên pha lê. Đọc đúng thì cửa mở.', '수정에 글자가 새겨져 있어요. 바르게 읽으면 문이 열려요.', 'Letters are carved in the crystal. Read them to open the door.'),
  },
  {
    ...door, id: 'purple-door', tint: '#b483ec', gives: ['colander', 'gourd'], plan: ['listen', 'listen', 'listen', 'listen', 'listen', 'listen'],
    title: t('Cửa tím', '보라 문', 'Purple door'),
    story: t('Có tiếng vọng sau cửa. Nghe xem đó là chữ nào.', '문 뒤에서 메아리가 들려요. 어떤 글자인지 들어 보세요.', 'There is an echo behind the door. Which letter is it?'),
  },
  {
    ...door, id: 'pink-door', tint: '#ff8fbc', gives: ['hairpin', 'stamp'], plan: ['blend', 'blend', 'blend', 'blend', 'blend', 'blend'],
    title: t('Cửa hồng', '분홍 문', 'Pink door'),
    story: t('Pha lê vỡ đôi. Ghép phụ âm với nguyên âm để nối lại.', '수정이 둘로 갈라졌어요. 자음과 모음을 합쳐 이어 주세요.', 'The crystals are split. Join consonants and vowels to mend them.'),
  },
  {
    ...door, id: 'yellow-door', tint: '#ffd45a', gives: ['cutter', 'cart'], plan: ['look', 'listen', 'blend', 'blend', 'listen', 'look'],
    title: t('Cửa vàng', '노란 문', 'Yellow door'),
    story: t('Cửa này đổi câu liên tục: lúc hỏi chữ, lúc hỏi âm.', '이 문은 글자와 소리를 번갈아 물어요.', 'This door keeps changing: sometimes letters, sometimes sounds.'),
  },
  {
    ...hardDoor, id: 'echo-gate', tint: '#4166c4', gives: ['card'], plan: ['hear', 'hear', 'hear', 'hear', 'hear', 'hear', 'blend', 'blend'],
    title: t('Cổng tiếng vọng', '메아리 문', 'Echo gate'),
    story: t('Tiếng vọng đọc cả âm tiết, và các đáp án rất giống nhau.', '메아리가 음절을 통째로 말하고, 보기는 서로 아주 비슷해요.', 'The echo speaks whole syllables, and the answers look very alike.'),
  },
  {
    ...hardDoor, id: 'elf-gate', tint: '#3f8f4d', gives: ['pencil'], plan: ['make', 'hear', 'make', 'blend', 'make', 'hear', 'make', 'blend'],
    title: t('Cổng vua Elf', '엘프 왕의 문', 'Elf King’s gate'),
    story: t('Vua Elf muốn thấy chính tay bạn tạo ra chữ.', '엘프 왕은 당신이 직접 만든 글자를 보고 싶어 해요.', 'The Elf King wants to see you make letters yourself.'),
  },
  {
    ...hardDoor, id: 'sleeper-gate', tint: '#8f2f28', gives: ['bed'], plan: ['hear', 'look', 'blend', 'make', 'listen', 'hear', 'blend', 'make'],
    title: t('Cổng người ngủ quên', '잠꾸러기의 문', 'Sleeper’s gate'),
    story: t('Người gác ngủ say. Trả lời đủ loại câu để đánh thức họ.', '문지기가 깊이 잠들었어요. 여러 문제를 풀어 깨워 주세요.', 'The keeper is fast asleep. Answer every kind of question to wake them.'),
  },
]

export const getSite = (id: string | undefined) => SITES.find((x) => x.id === id)
export const rewards = (site: Site): Item[] => site.gives.map((id) => getItem(id)!)
/** Đã lấy đủ công thức ở đây */
export const cleared = (log: ForgeEvent[], site: Site) => rewards(site).every((i) => stockOf(log, i).recipe)
