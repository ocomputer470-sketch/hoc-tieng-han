import type { Letter, Localized } from './types'

const same = (s: string): Localized => ({ vi: s, ko: s, en: s })
const t = (vi: string, ko: string, en: string): Localized => ({ vi, ko, en })

export const LETTERS: Letter[] = [
  // ---- 10 nguyên âm cơ bản ----
  {
    id: 'v-a', char: 'ㅏ', kind: 'vowel', name: '아', spoken: '아', sound: same('a'),
    hint: t('Như “a” trong “ba”.', '입을 크게 벌리고 내는 소리.', 'Like “a” in “father”.'),
    example: { word: '아기', roman: 'agi', meaning: t('em bé', '아기', 'baby') },
  },
  {
    id: 'v-ya', char: 'ㅑ', kind: 'vowel', name: '야', spoken: '야', sound: same('ya'),
    hint: t('Đọc nhanh “i-a” liền một hơi.', '‘이’에서 ‘아’로 빠르게 이어지는 소리.', 'Like “ya” in “yacht”.'),
    example: { word: '야구', roman: 'yagu', meaning: t('bóng chày', '야구', 'baseball') },
  },
  {
    id: 'v-eo', char: 'ㅓ', kind: 'vowel', name: '어', spoken: '어', sound: same('eo'),
    hint: t('Gần “o” trong “lo”, nhưng môi không tròn.', '입술을 둥글게 하지 않고 내는 소리.', 'Close to “u” in “cut”, a little further back.'),
    example: { word: '어머니', roman: 'eomeoni', meaning: t('mẹ', '어머니', 'mother') },
  },
  {
    id: 'v-yeo', char: 'ㅕ', kind: 'vowel', name: '여', spoken: '여', sound: same('yeo'),
    hint: t('Đọc nhanh “i” rồi sang ㅓ, liền một hơi.', '‘이’에서 ‘어’로 빠르게 이어지는 소리.', 'Close to “yu” in “yummy”.'),
    example: { word: '여기', roman: 'yeogi', meaning: t('ở đây', '여기', 'here') },
  },
  {
    id: 'v-o', char: 'ㅗ', kind: 'vowel', name: '오', spoken: '오', sound: same('o'),
    hint: t('Như “ô” trong “cô”, môi tròn.', '입술을 둥글게 모아 내는 소리.', 'Like “o” in “go”, but steady, with rounded lips.'),
    example: { word: '오이', roman: 'oi', meaning: t('dưa chuột', '오이', 'cucumber') },
  },
  {
    id: 'v-yo', char: 'ㅛ', kind: 'vowel', name: '요', spoken: '요', sound: same('yo'),
    hint: t('Đọc nhanh “i-ô” liền một hơi.', '‘이’에서 ‘오’로 빠르게 이어지는 소리.', 'Like “yo” in “yoga”.'),
    example: { word: '요리', roman: 'yori', meaning: t('món ăn, nấu ăn', '요리', 'cooking, dish') },
  },
  {
    id: 'v-u', char: 'ㅜ', kind: 'vowel', name: '우', spoken: '우', sound: same('u'),
    hint: t('Như “u” trong “thu”, môi tròn.', '입술을 둥글게 내밀고 내는 소리.', 'Like “oo” in “moon”.'),
    example: { word: '우유', roman: 'uyu', meaning: t('sữa', '우유', 'milk') },
  },
  {
    id: 'v-yu', char: 'ㅠ', kind: 'vowel', name: '유', spoken: '유', sound: same('yu'),
    hint: t('Đọc nhanh “i-u” liền một hơi.', '‘이’에서 ‘우’로 빠르게 이어지는 소리.', 'Like the word “you”.'),
    example: { word: '휴지', roman: 'hyuji', meaning: t('giấy vệ sinh, khăn giấy', '휴지', 'toilet paper, tissue') },
  },
  {
    id: 'v-eu', char: 'ㅡ', kind: 'vowel', name: '으', spoken: '으', sound: same('eu'),
    hint: t('Như “ư” trong “thư”, môi dẹt.', '입술을 옆으로 펴고 내는 소리.', 'Say “oo” with your lips spread flat.'),
    example: { word: '버스', roman: 'beoseu', meaning: t('xe buýt', '버스', 'bus') },
  },
  {
    id: 'v-i', char: 'ㅣ', kind: 'vowel', name: '이', spoken: '이', sound: same('i'),
    hint: t('Như “i” trong “đi”.', '입술을 옆으로 펴고 혀를 높여 내는 소리.', 'Like “ee” in “see”.'),
    example: { word: '기차', roman: 'gicha', meaning: t('tàu hỏa', '기차', 'train') },
  },

  // ---- 14 phụ âm cơ bản ----
  {
    id: 'c-giyeok', char: 'ㄱ', kind: 'consonant', name: '기역', spoken: '가', sound: same('g / k'),
    hint: t('Đầu từ gần “c” nhẹ; giữa hai nguyên âm gần “g”.', '단어 첫머리에서는 약한 소리, 모음 사이에서는 울리는 소리.', 'A soft “k” at the start of a word, “g” between vowels.'),
    example: { word: '고기', roman: 'gogi', meaning: t('thịt', '고기', 'meat') },
  },
  {
    id: 'c-nieun', char: 'ㄴ', kind: 'consonant', name: '니은', spoken: '나', sound: same('n'),
    hint: t('Như “n” trong “na”.', '혀끝을 윗잇몸에 대고 내는 콧소리.', 'Like “n” in “no”.'),
    example: { word: '나무', roman: 'namu', meaning: t('cây', '나무', 'tree') },
  },
  {
    id: 'c-digeut', char: 'ㄷ', kind: 'consonant', name: '디귿', spoken: '다', sound: same('d / t'),
    hint: t('Đầu từ gần “t” nhẹ; giữa hai nguyên âm gần “đ”.', '단어 첫머리에서는 약한 소리, 모음 사이에서는 울리는 소리.', 'A soft “t” at the start of a word, “d” between vowels.'),
    example: { word: '두부', roman: 'dubu', meaning: t('đậu phụ', '두부', 'tofu') },
  },
  {
    id: 'c-rieul', char: 'ㄹ', kind: 'consonant', name: '리을', spoken: '라', sound: same('r / l'),
    hint: t('Giữa “r” và “l”, đầu lưỡi chạm nhẹ một cái. Đứng cuối âm tiết thì gần “l”.', '혀끝을 윗잇몸에 가볍게 튕기는 소리. 받침에서는 혀끝을 붙인다.', 'A quick tap between “r” and “l”; close to “l” at the end of a syllable.'),
    example: { word: '라면', roman: 'ramyeon', meaning: t('mì gói', '라면', 'instant noodles') },
  },
  {
    id: 'c-mieum', char: 'ㅁ', kind: 'consonant', name: '미음', spoken: '마', sound: same('m'),
    hint: t('Như “m” trong “ma”.', '두 입술을 붙였다 떼며 내는 콧소리.', 'Like “m” in “mom”.'),
    example: { word: '모자', roman: 'moja', meaning: t('mũ', '모자', 'hat') },
  },
  {
    id: 'c-bieup', char: 'ㅂ', kind: 'consonant', name: '비읍', spoken: '바', sound: same('b / p'),
    hint: t('Đầu từ gần “p” nhẹ; giữa hai nguyên âm gần “b”.', '단어 첫머리에서는 약한 소리, 모음 사이에서는 울리는 소리.', 'A soft “p” at the start of a word, “b” between vowels.'),
    example: { word: '비누', roman: 'binu', meaning: t('xà phòng', '비누', 'soap') },
  },
  {
    id: 'c-siot', char: 'ㅅ', kind: 'consonant', name: '시옷', spoken: '사', sound: same('s'),
    hint: t('Như “x” trong “xa”. Đứng trước ㅣ thì gần “sh” tiếng Anh.', '혀끝과 윗잇몸 사이로 공기를 내보내는 소리.', 'Like “s” in “sun”; close to “sh” before ㅣ.'),
    example: { word: '주스', roman: 'juseu', meaning: t('nước ép', '주스', 'juice') },
  },
  {
    id: 'c-ieung', char: 'ㅇ', kind: 'consonant', name: '이응', spoken: '아',
    sound: t('câm / ng', '소리 없음 / ng', 'silent / ng'),
    hint: t('Đứng đầu âm tiết thì câm, chỉ đọc nguyên âm. Đứng cuối thì đọc “ng”.', '첫소리에서는 소리가 없고, 받침에서는 ‘ng’ 소리.', 'Silent at the start of a syllable, “ng” at the end.'),
    example: { word: '아파트', roman: 'apateu', meaning: t('căn hộ chung cư', '아파트', 'apartment') },
  },
  {
    id: 'c-jieut', char: 'ㅈ', kind: 'consonant', name: '지읒', spoken: '자', sound: same('j'),
    hint: t('Đầu từ gần “ch” nhẹ; giữa hai nguyên âm gần “j” tiếng Anh.', '단어 첫머리에서는 약한 소리, 모음 사이에서는 울리는 소리.', 'A soft “ch” at the start of a word, “j” between vowels.'),
    example: { word: '지도', roman: 'jido', meaning: t('bản đồ', '지도', 'map') },
  },
  {
    id: 'c-chieut', char: 'ㅊ', kind: 'consonant', name: '치읓', spoken: '차',
    sound: t('ch (bật hơi)', 'ch (거센소리)', 'ch (strong puff)'),
    hint: t('Giống ㅈ nhưng bật hơi mạnh.', 'ㅈ보다 숨을 세게 내보내는 소리.', 'Like “ch” in “cheese”, with a strong puff of air.'),
    example: { word: '고추', roman: 'gochu', meaning: t('ớt', '고추', 'chili pepper') },
  },
  {
    id: 'c-kieuk', char: 'ㅋ', kind: 'consonant', name: '키읔', spoken: '카',
    sound: t('k (bật hơi)', 'k (거센소리)', 'k (strong puff)'),
    hint: t('Giống ㄱ nhưng bật hơi mạnh. Không phải “kh” trong “không”.', 'ㄱ보다 숨을 세게 내보내는 소리.', 'Like “k” in “kite”, with a strong puff of air.'),
    example: { word: '커피', roman: 'keopi', meaning: t('cà phê', '커피', 'coffee') },
  },
  {
    id: 'c-tieut', char: 'ㅌ', kind: 'consonant', name: '티읕', spoken: '타',
    sound: t('t (bật hơi)', 't (거센소리)', 't (strong puff)'),
    hint: t('Như “th” trong “thu”, bật hơi mạnh.', 'ㄷ보다 숨을 세게 내보내는 소리.', 'Like “t” in “top”, with a strong puff of air.'),
    example: { word: '토마토', roman: 'tomato', meaning: t('cà chua', '토마토', 'tomato') },
  },
  {
    id: 'c-pieup', char: 'ㅍ', kind: 'consonant', name: '피읖', spoken: '파',
    sound: t('p (bật hơi)', 'p (거센소리)', 'p (strong puff)'),
    hint: t('Là “p” bật hơi mạnh. Không phải “ph” trong “phở”.', 'ㅂ보다 숨을 세게 내보내는 소리.', 'Like “p” in “pen”, with a strong puff of air. Not “f”.'),
    example: { word: '피자', roman: 'pija', meaning: t('pizza', '피자', 'pizza') },
  },
  {
    id: 'c-hieut', char: 'ㅎ', kind: 'consonant', name: '히읗', spoken: '하', sound: same('h'),
    hint: t('Như “h” trong “ha”.', '목에서 숨을 내보내는 소리.', 'Like “h” in “hat”.'),
    example: { word: '하나', roman: 'hana', meaning: t('một (số đếm)', '하나', 'one') },
  },
]

const byId = new Map(LETTERS.map((l) => [l.id, l]))

export function getLetter(id: string): Letter {
  const letter = byId.get(id)
  if (!letter) throw new Error(`Không có chữ với ID ${id}`)
  return letter
}
