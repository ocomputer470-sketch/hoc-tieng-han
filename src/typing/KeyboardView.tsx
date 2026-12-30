import { isVowel, ROWS, type Key } from './keyboard'

/** Hình bàn phím để nhìn vị trí. Máy không có bàn phím thì chạm thẳng vào phím trên hình. */
export function KeyboardView({ label, next, wrong, onPress }: { label: string; next: string | null; wrong: string | null; onPress(key: Key): void }) {
  return (
    <div className="keyboard" role="group" aria-label={label}>
      {ROWS.map((keys, i) => (
        <div key={i} className="key-row">
          {keys.map((k) => {
            const state = k.jamo === next ? 'next' : k.code === wrong ? 'wrong' : ''
            // F và J có gờ nổi để đặt ngón trỏ.
            const home = k.latin === 'F' || k.latin === 'J' ? 'home' : ''
            return (
              <button key={k.code} type="button" tabIndex={-1} aria-label={`${k.jamo}, ${k.latin}`} onPointerDown={(e) => e.button === 0 && onPress(k)} className={`cap ${isVowel(k.jamo) ? 'vowel' : 'consonant'} ${state} ${home}`}>
                <span className="latin">{k.latin}</span>
                <span className="jamo" lang="ko">{k.jamo}</span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
