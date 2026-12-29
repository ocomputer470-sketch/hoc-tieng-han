import { expect, test } from 'vitest'
import { rankKoreanVoices } from './voices'

const v = (name: string, lang = 'ko-KR', extra = {}) => ({ name, voiceURI: name, lang, default: false, localService: true, ...extra })
const heami = v('Microsoft Heami - Korean (Korean)', 'ko-KR', { default: true })
const sunHi = v('Microsoft SunHi Online (Natural) - Korean (Korea)', 'ko-KR', { localService: false })
const google = v('Google 한국의', 'ko-KR', { localService: false })

test('ưu tiên giọng Natural của Edge, kể cả khi giọng cũ là mặc định và đứng trước', () => {
  expect(rankKoreanVoices([heami, google, sunHi])).toEqual([sunHi, google, heami])
})

test('nhận ra giọng chất lượng cao của Apple qua voiceURI', () => {
  const yuna = v('Yuna')
  const better = v('Yuna', 'ko-KR', { voiceURI: 'com.apple.voice.premium.ko-KR.Yuna' })
  expect(rankKoreanVoices([yuna, better])[0]).toBe(better)
})

test('không có giọng tự nhiên thì dùng giọng mặc định, và bỏ qua tiếng khác', () => {
  const other = v('Khác', 'ko_KR')
  expect(rankKoreanVoices([v('Jenny (Natural)', 'en-US'), other, heami])).toEqual([heami, other])
  expect(rankKoreanVoices([v('Konkani', 'kok-IN')])).toEqual([])
})
