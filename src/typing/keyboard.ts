/** Bàn phím Hàn 2 bộ (두벌식), kiểu mặc định trên Windows, Mac và điện thoại ở Hàn Quốc. */
export interface Key {
  /** Vị trí phím trên bàn phím thật (KeyboardEvent.code), không phụ thuộc bộ gõ đang bật */
  code: string
  latin: string
  jamo: string
  /** Chữ khi giữ Shift, nếu khác */
  shifted?: string
}

const row = (latin: string, jamo: string, shifted = ''): Key[] =>
  [...latin].map((l, i) => {
    const up = shifted[i]
    return { code: `Key${l}`, latin: l, jamo: jamo[i]!, ...(up && up !== ' ' ? { shifted: up } : {}) }
  })

export const ROWS: Key[][] = [
  row('QWERTYUIOP', 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅃㅉㄸㄲㅆ   ㅒㅖ'),
  row('ASDFGHJKL', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ'),
  row('ZXCVBNM', 'ㅋㅌㅊㅍㅠㅜㅡ'),
]

const KEYS = ROWS.flat()
export const keyByCode = (code: string) => KEYS.find((k) => k.code === code)
export const keyByJamo = (jamo: string) => KEYS.find((k) => k.jamo === jamo)
export const isVowel = (jamo: string) => MEDIALS.includes(jamo)

const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const MEDIALS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
const FINALS = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'

/** Tách từ thành các phím cần gõ. Chưa hỗ trợ chữ ghép như ㅘ, ㄳ (phải gõ hai phím). */
export const toJamo = (text: string): string[] =>
  [...text].flatMap((c) => {
    const n = c.charCodeAt(0) - 0xac00
    if (n < 0 || n >= 11172) return [c]
    const final = FINALS[n % 28]!
    return [INITIALS[Math.floor(n / 588)]!, MEDIALS[Math.floor((n % 588) / 28)]!, ...(final === ' ' ? [] : [final])]
  })

/** Ghép các phím đã gõ thành chữ, giống bộ gõ thật: 라 + ㅁ thành 람, gõ thêm ㅕ thì ㅁ nhảy sang thành 라며. */
export function compose(jamo: string[]): string {
  let out = ''
  for (let i = 0; i < jamo.length; ) {
    const [a, b, c, d] = jamo.slice(i, i + 4)
    const l = INITIALS.indexOf(a!)
    const v = b ? MEDIALS.indexOf(b) : -1
    if (l < 0 || v < 0) {
      out += a
      i++
      continue
    }
    const t = c && !isVowel(c) && !(d && isVowel(d)) ? Math.max(0, FINALS.indexOf(c)) : 0
    out += String.fromCharCode(0xac00 + (l * 21 + v) * 28 + t)
    i += t ? 3 : 2
  }
  return out
}
