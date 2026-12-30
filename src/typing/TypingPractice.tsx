import { useEffect, useState } from 'react'
import { ListenButton } from '../components/ListenButton'
import type { Letter } from '../content/types'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'
import { compose, isVowel, keyByCode, keyByJamo, toJamo, type Key } from './keyboard'
import { KeyboardView } from './KeyboardView'

export type TypeMode = 'type' | 'type-free'

/** Gõ chữ đơn, rồi âm tiết, rồi từ ngoài đời. */
export function TypingPractice(props: {
  letter: Letter
  mode: TypeMode
  /** false khi đang ẩn, lúc đó không nhận phím */
  active: boolean
  onRedo(): void
  onFree(): void
  nextHref: string
  nextLabel: string
}) {
  const { letter, mode, active, onRedo, onFree, nextHref, nextLabel } = props
  const { lang, s } = useStrings()
  const { addWriting } = useProgress()
  const tasks = [letter.char, letter.spoken, letter.example.word]
  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState<string[]>([])
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState<{ code: string; jamo: string; latin: string } | null>(null)

  const finished = step === tasks.length
  const target = tasks[Math.min(step, tasks.length - 1)]!
  const jamo = toJamo(target)
  const next = finished ? null : jamo[typed.length]!

  const press = (key: Key, shift: boolean) => {
    if (!next) return
    const shifted = shift ? key.shifted : undefined
    if (shifted || key.jamo !== next) {
      setMisses(misses + 1)
      setWrong({ code: key.code, jamo: shifted ?? key.jamo, latin: shifted ? `Shift + ${key.latin}` : key.latin })
      return
    }
    setWrong(null)
    if (typed.length + 1 < jamo.length) return setTyped([...typed, next])
    setTyped([])
    setStep(step + 1)
    if (step + 1 === tasks.length) addWriting({ letterId: letter.id, mode, misses, at: new Date().toISOString() })
  }

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      // Xét theo vị trí phím, nên đang bật bộ gõ nào (Unikey, Telex, tiếng Hàn) cũng gõ được.
      const key = keyByCode(e.code)
      if (!key) return
      e.preventDefault()
      press(key, e.shiftKey)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const nextKey = next ? keyByJamo(next)! : null
  const shown = mode === 'type' || wrong !== null
  const message = finished
    ? mode === 'type' ? s.typeDone : misses === 0 ? s.typeFreeDone : s.typeFreeDoneMissed(misses)
    : wrong
      ? s.typeWrong(wrong.jamo, wrong.latin, next!, nextKey!.latin)
      : mode === 'type'
        ? s.typeNext(next!, nextKey!.latin, isVowel(next!))
        : s.typeFreeStart
  const notes = [s.typeSteps.letter, s.typeSteps.syllable, lang === 'ko' ? s.typeSteps.word : letter.example.meaning[lang]]

  return (
    <div className="typing">
      <ol className="type-steps">
        {tasks.map((t, i) => (
          <li key={i} className={i === step ? 'now' : i < step ? 'past' : undefined}>
            <span className="type-text" lang="ko">{t}</span>
            <span className="type-note">{notes[i]}</span>
          </li>
        ))}
      </ol>
      <p className="type-line" lang="ko" aria-label={s.typedSoFar}>
        {finished ? target : compose(typed)}
        {!finished && <span className="caret" />}
      </p>
      <KeyboardView label={s.keyboard} next={shown ? next : null} wrong={wrong?.code ?? null} onPress={(key) => press(key, false)} />
      <div className="type-foot">
        <div className="talk small" aria-live="polite">
          <Octopus key={finished ? 'done' : 'typing'} mood={finished ? 'happy' : wrong ? 'sad' : 'idle'} />
          <p className="bubble">{message}</p>
        </div>
        <div className="write-tools">
          <ListenButton text={target} label={s.listen} />
          <button type="button" className="btn small ghost" onClick={onRedo}>{s.retype}</button>
          {finished && mode === 'type' && <button type="button" className="btn small" onClick={onFree}>{s.typeModes['type-free']}</button>}
          <a className={finished && mode === 'type-free' ? 'btn small' : 'btn small ghost'} href={nextHref}>{nextLabel}</a>
        </div>
      </div>
      <details className="ime">
        <summary>{s.imeHow}</summary>
        <ul>{s.imeSteps.map((x) => <li key={x}>{x}</li>)}</ul>
      </details>
    </div>
  )
}
