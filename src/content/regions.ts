import type { Localized } from './types'

/** Một vùng trên bản đồ, ứng với một phần của lộ trình học. */
export interface Region {
  /** ID nằm trong đường dẫn, không đổi */
  id: string
  title: Localized
  place: Localized
  /** Học xong làm được gì */
  goal: Localized
  /** Vùng đã có bài. Vùng khác vẫn vào xem được. */
  ready?: true
  soon: Localized[]
}

const test: Localized = { vi: 'Kiểm tra cuối chặng', ko: '단계 마무리 시험', en: 'End-of-stage test' }

/** Xếp theo thứ tự học. Vị trí từng vùng trên bản đồ nằm ở map/layouts.ts, cùng thứ tự. */
export const REGIONS: Region[] = [
  {
    id: 'alphabet',
    ready: true,
    title: { vi: '1. Bảng chữ cái', ko: '1. 한글', en: '1. Alphabet' },
    place: { vi: 'Bãi biển kho báu', ko: '보물 해변', en: 'Treasure Beach' },
    goal: { vi: 'Đọc và viết được từ đơn giản.', ko: '쉬운 단어를 읽고 쓸 수 있어요.', en: 'Read and write simple words.' },
    soon: [
      { vi: 'Ghép âm tiết', ko: '음절 만들기', en: 'Building syllables' },
      { vi: '5 phụ âm đôi và 11 nguyên âm ghép', ko: '쌍자음 5개와 복합 모음 11개', en: '5 double consonants and 11 compound vowels' },
      { vi: 'Patchim và đọc từ đơn giản', ko: '받침과 쉬운 단어 읽기', en: 'Final consonants and simple words' },
      test,
    ],
  },
  {
    id: 'first-sentences',
    title: { vi: '2. Câu đầu tiên', ko: '2. 첫 문장', en: '2. First sentences' },
    place: { vi: 'Đế đô', ko: '황제의 도읍', en: 'Imperial Capital' },
    goal: { vi: 'Tự giới thiệu được vài câu.', ko: '몇 문장으로 자기소개를 할 수 있어요.', en: 'Introduce yourself in a few sentences.' },
    soon: [
      { vi: 'Chào hỏi', ko: '인사', en: 'Greetings' },
      { vi: 'Gia đình', ko: '가족', en: 'Family' },
      { vi: '이에요/예요 và 은/는', ko: '이에요/예요, 은/는', en: '이에요/예요 and 은/는' },
      test,
    ],
  },
  {
    id: 'daily-life',
    title: { vi: '3. Sinh hoạt hằng ngày', ko: '3. 일상생활', en: '3. Daily life' },
    place: { vi: 'Hang pha lê', ko: '수정 동굴', en: 'Crystal Cave' },
    goal: { vi: 'Kể được một ngày của mình.', ko: '나의 하루를 이야기할 수 있어요.', en: 'Talk about your day.' },
    soon: [
      { vi: 'Số, giờ và ngày', ko: '숫자, 시간, 날짜', en: 'Numbers, time and dates' },
      { vi: 'Đuôi câu 아요/어요', ko: '-아요/어요', en: 'The ending 아요/어요' },
      { vi: 'Tân ngữ với 을/를', ko: '목적어와 을/를', en: 'Objects with 을/를' },
      test,
    ],
  },
  {
    id: 'writing-basic',
    title: { vi: 'Viết đoạn cơ bản', ko: '기초 글쓰기', en: 'Basic writing' },
    place: { vi: 'Vùng đất của Elf', ko: '엘프의 땅', en: 'Land of the Elves' },
    goal: { vi: 'Viết đoạn văn 2 đến 5 câu.', ko: '2~5문장으로 글을 쓸 수 있어요.', en: 'Write short texts of 2 to 5 sentences.' },
    soon: [
      { vi: 'Giới thiệu bản thân', ko: '자기소개', en: 'Introducing yourself' },
      { vi: 'Tin nhắn làm quen', ko: '처음 인사하는 메시지', en: 'A message to someone new' },
      { vi: 'Hẹn gặp', ko: '약속 잡기', en: 'Making plans' },
      { vi: 'Báo đến muộn', ko: '늦는다고 알리기', en: 'Saying you will be late' },
      { vi: 'Nhật ký ngắn', ko: '짧은 일기', en: 'A short diary' },
    ],
  },
  {
    id: 'food-and-travel',
    title: { vi: '4. Ăn uống và đi lại', ko: '4. 음식과 길 찾기', en: '4. Food and travel' },
    place: { vi: 'Chợ đêm thế giới ngầm', ko: '지하 세계 야시장', en: 'Underworld Night Market' },
    goal: { vi: 'Gọi món, mua đồ và hỏi đường được.', ko: '주문하고, 물건을 사고, 길을 물을 수 있어요.', en: 'Order food, shop and ask for directions.' },
    soon: [
      { vi: 'Giá tiền', ko: '가격', en: 'Prices' },
      { vi: 'Gọi món ở quán ăn', ko: '식당에서 주문하기', en: 'Ordering at a restaurant' },
      { vi: 'Hỏi đường', ko: '길 묻기', en: 'Asking for directions' },
      test,
    ],
  },
  {
    id: 'conversation',
    title: { vi: '5. Giao tiếp mở rộng', ko: '5. 폭넓은 대화', en: '5. Wider conversation' },
    place: { vi: 'Vịnh Belrin', ko: '벨린만', en: 'Belrin Bay' },
    goal: { vi: 'Kể chuyện quá khứ, tương lai và nhờ giúp được.', ko: '과거와 미래를 말하고 도움을 부탁할 수 있어요.', en: 'Talk about past and future, and ask for help.' },
    soon: [
      { vi: 'Quá khứ và tương lai', ko: '과거와 미래', en: 'Past and future' },
      { vi: 'Câu nối', ko: '문장 잇기', en: 'Linking sentences' },
      { vi: 'Gọi điện', ko: '전화하기', en: 'Phone calls' },
      { vi: 'Nhờ giúp', ko: '도움 부탁하기', en: 'Asking for help' },
      test,
    ],
  },
  {
    id: 'writing-advanced',
    title: { vi: 'Viết đoạn nâng cao', ko: '심화 글쓰기', en: 'Advanced writing' },
    place: { vi: 'Tháp pháp sư', ko: '마법사의 탑', en: 'Wizard’s Tower' },
    goal: { vi: 'Viết đoạn văn 5 đến 10 câu dùng được ngoài đời.', ko: '실생활에서 쓰는 글을 5~10문장으로 쓸 수 있어요.', en: 'Write 5 to 10 sentences for real-life needs.' },
    soon: [
      { vi: 'Đánh giá quán', ko: '가게 후기', en: 'Reviewing a restaurant' },
      { vi: 'Đặt bàn hoặc đặt phòng', ko: '식당이나 숙소 예약', en: 'Booking a table or a room' },
      { vi: 'Hỏi shop về đơn hàng', ko: '주문 문의', en: 'Asking a shop about an order' },
      { vi: 'Email xin nghỉ', ko: '휴가 신청 이메일', en: 'An email asking for time off' },
      { vi: 'Đơn từ đơn giản', ko: '간단한 신청서', en: 'Simple forms' },
      { vi: 'Báo chủ nhà sửa đồ', ko: '집주인에게 수리 요청', en: 'Asking the landlord for a repair' },
      { vi: 'Thư cảm ơn', ko: '감사 편지', en: 'A thank-you letter' },
    ],
  },
]
