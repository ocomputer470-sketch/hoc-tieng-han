export type Lang = 'vi' | 'ko' | 'en'
export type Localized = Record<Lang, string>
export type LetterKind = 'vowel' | 'consonant'

export interface Letter {
  /** ID cố định. Tiến độ học lưu theo ID này nên KHÔNG được đổi. */
  id: string
  char: string
  kind: LetterKind
  /** Tên chữ trong tiếng Hàn */
  name: string
  /** Âm tiết để máy đọc mẫu: phụ âm không tự đọc được nên ghép với ㅏ */
  spoken: string
  /** Nhãn âm ngắn, dùng làm đáp án trắc nghiệm */
  sound: Localized
  /** Cách phát âm */
  hint: Localized
  example: { word: string; roman: string; meaning: Localized }
}

export interface Lesson {
  id: string
  kind: LetterKind
  index: number
  letterIds: string[]
}
