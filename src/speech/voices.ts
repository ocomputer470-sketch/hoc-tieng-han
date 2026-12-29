type Voice = Pick<SpeechSynthesisVoice, 'name' | 'voiceURI' | 'lang' | 'default' | 'localService'>

/** Edge ghi "Natural", máy Apple ghi "Premium" hoặc "Enhanced" cho giọng có ngữ điệu tự nhiên. */
function quality(v: Voice): number {
  const id = `${v.name} ${v.voiceURI}`
  if (/natural|neural|premium/i.test(id)) return 3
  if (/enhanced/i.test(id)) return 2
  if (/google/i.test(id)) return 1
  return 0
}

/** Các giọng tiếng Hàn, giọng tự nhiên nhất đứng đầu. */
export function rankKoreanVoices<V extends Voice>(voices: readonly V[]): V[] {
  return voices
    .filter((v) => /^ko([-_]|$)/i.test(v.lang))
    .sort((a, b) => quality(b) - quality(a) || Number(b.default) - Number(a.default))
}
