import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ListenButton } from '../components/ListenButton'
import { LESSONS } from '../content/lessons'
import { getLetter, LETTERS } from '../content/letters'
import type { Letter } from '../content/types'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { speak } from '../speech/speech'
import { compose, keyByCode } from '../typing/keyboard'
import { KeyboardView } from '../typing/KeyboardView'
import { gradeStroke, lengthOf } from '../writing/grade'
import { SPLIT_STROKES, STROKES, type Stroke } from '../writing/strokes'
import { WritingPad } from '../writing/WritingPad'
import type { Ask } from './asks'
import { useForgeStrings } from './strings'

const byChar = new Map(LETTERS.map((l) => [l.char, l]))
/** Chữ đơn thì đọc âm mẫu, âm tiết thì đọc chính nó. */
const voiceOf = (ask: Ask) => (ask.letters.length === 1 ? ask.letters[0]!.spoken : ask.answer)

/** Đọc câu nghe. Phải gọi ngay trong lúc xử lý cú bấm, vì iPhone chặn âm thanh tự phát. */
export const playAsk = (ask: Ask | undefined) => {
  if (ask?.kind === 'listen' || ask?.kind === 'hear') speak(voiceOf(ask))
}

/** Một lượt câu hỏi. Kết quả trả về qua onDone, không ghi vào lịch sử trả lời nên sai cũng không mất chữ đã thuộc. */
export function Challenge(props: {
  asks: Ask[]
  need: number
  /** asks có thể khác lúc đầu, nếu người học đổi câu bằng thẻ bài */
  onDone(right: boolean[], asks: Ask[]): void
  onRestart(): void
  /** Thẻ bài: đổi câu đang hỏi. left là số thẻ còn lại, null là không giới hạn. */
  card?: { left: number | null; draw(): Ask | undefined }
}) {
  const { need, onDone, onRestart, card } = props
  const { s } = useStrings()
  const f = useForgeStrings()
  const [asks, setAsks] = useState(props.asks)
  const [right, setRight] = useState<boolean[]>([])
  const [index, setIndex] = useState(0)
  const [swapped, setSwapped] = useState(false)
  const ask = asks[index]!
  const answered = right.length > index
  const lost = right.filter((r) => !r).length > asks.length - need

  const next = () => {
    if (index + 1 === asks.length) return onDone(right, asks)
    setIndex(index + 1)
    playAsk(asks[index + 1])
  }
  const swap = () => {
    const other = card?.draw()
    if (!other) return
    setSwapped(true)
    setAsks(asks.map((a, i) => (i === index ? other : a)))
    playAsk(other)
  }

  return (
    <div className="quiz challenge">
      <p className="challenge-count">{s.progress(index + 1, asks.length)}</p>
      <progress value={index + 1} max={asks.length} aria-label={s.progress(index + 1, asks.length)} />
      <AskView
        key={ask.id + index}
        ask={ask}
        last={index + 1 === asks.length}
        onAnswer={(ok) => setRight([...right, ok])}
        onNext={next}
      >
        {!answered && card && !swapped && <button type="button" className="btn small ghost swap" onClick={swap}>{f.swap(card.left)}</button>}
        {answered && lost && index + 1 < asks.length && (
          <div className="lost">
            <p>{f.cannotPass}</p>
            <button type="button" className="btn small ghost" onClick={onRestart}>{f.restart}</button>
          </div>
        )}
      </AskView>
    </div>
  )
}

function AskView({ ask, last, onAnswer, onNext, children }: { ask: Ask; last: boolean; onAnswer(right: boolean): void; onNext(): void; children: ReactNode }) {
  const { lang, s } = useStrings()
  const f = useForgeStrings()
  const { kind, answer, letters, options } = ask
  const [picked, setPicked] = useState<string | null>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const letter = letters[0]!

  const pick = (choice: string) => {
    if (picked !== null) return
    setPicked(choice)
    onAnswer(choice === answer)
  }

  useEffect(() => {
    if (picked !== null) nextRef.current?.focus()
  }, [picked])

  // Máy tính: bấm phím 1–4 để chọn đáp án.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const option = /^[1-4]$/.test(e.key) ? options[Number(e.key) - 1] : undefined
      if (option) pick(option)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const title = {
    look: f.askLook,
    listen: letter.kind === 'vowel' ? f.askVowel : f.askConsonant,
    blend: f.askBlend,
    hear: f.askHear,
    type: f.askType,
    draw: f.askDraw,
  }[kind]
  const sounds = letters.map((l) => l.sound[lang]).join(' + ')
  const explained = letters.length > 1 ? `${answer} (${letters.map((l) => l.char).join(' + ')})` : `${answer} (${letter.sound[lang]})`
  const ok = picked === answer

  return (
    <>
      <h1>{title}</h1>
      <div className={`prompt ${kind === 'type' || kind === 'draw' ? 'low' : ''}`}>
        {kind === 'look' && <span className={`glyph ${letter.kind}`} lang="ko">{answer}</span>}
        {kind === 'blend' && (
          <p className="blend" lang="ko">
            {letters.map((l, i) => <span key={l.id}>{i > 0 && <i>+</i>}<b className={`glyph ${l.kind}`}>{l.char}</b></span>)}
          </p>
        )}
        {(kind === 'listen' || kind === 'hear') && <ListenButton text={voiceOf(ask)} label={s.replay} big />}
        {(kind === 'type' || kind === 'draw') && <p className="sounds"><strong>{sounds}</strong><ListenButton text={voiceOf(ask)} label={s.listen} /></p>}
      </div>
      {kind === 'type' ? (
        <TypeAnswer locked={picked !== null} onDone={pick} />
      ) : kind === 'draw' ? (
        <DrawAnswer letter={letter} locked={picked !== null} onDone={(good) => pick(good ? answer : '')} />
      ) : (
        <div className="options">
          {options.map((o) => {
            const state = picked === null ? '' : o === answer ? 'right' : o === picked ? 'wrong' : 'dim'
            return (
              <button key={o} type="button" className={`option ${kind === 'look' ? '' : 'listen'} ${state}`} disabled={picked !== null} onClick={() => pick(o)}>
                {kind === 'look' ? byChar.get(o)!.sound[lang] : <span lang="ko">{o}</span>}
              </button>
            )
          })}
        </div>
      )}
      <div className="feedback talk" aria-live="polite">
        <Octopus key={picked === null ? 'waiting' : 'answered'} mood={picked === null ? 'idle' : ok ? 'happy' : 'sad'} />
        {picked !== null && (
          <div className="bubble"><p className={ok ? 'verdict ok' : 'verdict no'}>{ok ? f.right : f.wrong(explained)}</p></div>
        )}
      </div>
      {children}
      {picked !== null && (
        <div className="after">
          <ListenButton text={voiceOf(ask)} label={s.listen} />
          <button ref={nextRef} type="button" className="btn" onClick={onNext}>{last ? f.seeResult : s.nextQuestion}</button>
        </div>
      )}
    </>
  )
}

/** Gõ xong mới bấm kiểm tra, để lỡ tay thì xóa được. */
function TypeAnswer({ locked, onDone }: { locked: boolean; onDone(text: string): void }) {
  const { s } = useStrings()
  const f = useForgeStrings()
  const [typed, setTyped] = useState<string[]>([])
  const add = (jamo: string) => !locked && setTyped((t) => (t.length < 4 ? [...t, jamo] : t))
  const done = () => !locked && typed.length > 0 && onDone(compose(typed))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (locked || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const key = keyByCode(e.code)
      if (key) add((e.shiftKey && key.shifted) || key.jamo)
      else if (e.key === 'Backspace') setTyped((t) => t.slice(0, -1))
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) done()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="typing">
      <p className="type-line" lang="ko" aria-label={s.typedSoFar}>{compose(typed)}{!locked && <span className="caret" />}</p>
      {!locked && (
        <>
          <KeyboardView label={s.keyboard} next={null} wrong={null} onPress={(k) => add(k.jamo)} />
          <div className="type-answer">
            <button type="button" className="btn small ghost" disabled={typed.length === 0} onClick={() => setTyped(typed.slice(0, -1))}>{f.erase}</button>
            <button type="button" className="btn small" disabled={typed.length === 0} onClick={done}>{f.check}</button>
          </div>
        </>
      )}
    </div>
  )
}

/** Tự viết chữ. Mỗi nét được viết hỏng một lần, hỏng lần hai thì tính là sai. */
function DrawAnswer({ letter, locked, onDone }: { letter: Letter; locked: boolean; onDone(good: boolean): void }) {
  const f = useForgeStrings()
  const [strokes, setStrokes] = useState(STROKES[letter.id]!)
  const [done, setDone] = useState(0)
  const [missed, setMissed] = useState<Stroke | null>(null)
  const [tried, setTried] = useState(false)

  const onStroke = (stroke: Stroke) => {
    if (locked || lengthOf(stroke) < 3) return
    const split = SPLIT_STROKES[letter.id]
    const plan = [strokes, ...(split ? [split] : [])].find((p) => gradeStroke(stroke, p, done, 'free').ok)
    if (!plan) {
      setMissed(stroke)
      if (tried) return onDone(false)
      return setTried(true)
    }
    setStrokes(plan)
    setDone(done + 1)
    setMissed(null)
    setTried(false)
    if (done + 1 === plan.length) onDone(true)
  }

  return (
    <div className="draw-answer">
      {/* Không ghi chữ cần viết vào nhãn, vì như vậy là lộ đáp án. */}
      <WritingPad
        label={f.askDraw} strokes={strokes} done={locked ? strokes.length : done} ghost={false} hint="none"
        missed={missed} demo={false} onDemoEnd={() => {}} onStart={() => setMissed(null)} onStroke={onStroke}
      />
      {tried && !locked && <p role="status">{f.drawHint}</p>}
    </div>
  )
}

/** Các chữ trả lời sai trong một lượt, để biết cần ôn gì. */
export const missedLetters = (asks: Ask[], right: boolean[]): Letter[] =>
  [...new Set(asks.filter((_, i) => !right[i]).flatMap((a) => a.letters.map((l) => l.id)))].map(getLetter)

export const lessonHref = (letter: Letter) => `#/learn/${LESSONS.find((l) => l.letterIds.includes(letter.id))!.id}/${letter.id}`

export function Failed({ asks, right, onRetry, back }: { asks: Ask[]; right: boolean[]; onRetry(): void; back: ReactNode }) {
  const f = useForgeStrings()
  const { lang } = useStrings()
  return (
    <div className="result">
      <div className="talk">
        <Octopus mood="sad" />
        <h1>{f.failed(right.filter(Boolean).length, asks.length)}</h1>
      </div>
      <p>{f.failedLead}</p>
      <ul className="chips">
        {missedLetters(asks, right).map((l) => (
          <li key={l.id}><a className={`chip need ${l.kind}`} href={lessonHref(l)}><span lang="ko">{l.char}</span> {l.sound[lang]}</a></li>
        ))}
      </ul>
      <div className="result-actions">
        <button type="button" className="btn" onClick={onRetry}>{f.tryAgain}</button>
        {back}
      </div>
    </div>
  )
}
