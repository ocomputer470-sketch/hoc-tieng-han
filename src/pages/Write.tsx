import { useState } from 'react'
import { ListenButton } from '../components/ListenButton'
import { lettersOf } from '../content/lessons'
import type { Lesson, Letter } from '../content/types'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'
import { canWrite } from '../progress/status'
import { useRoute } from '../router'
import { gradeStroke, lengthOf, type Miss, type WriteMode } from '../writing/grade'
import { SPLIT_STROKES, STROKES, type Stroke } from '../writing/strokes'
import { StrokeOrder, WritingPad } from '../writing/WritingPad'

const MODES: WriteMode[] = ['trace', 'free']
/** Tự viết sai một nét bấy nhiêu lần thì hiện nét mẫu. */
const SHOW_AFTER = 2

export function Write({ lesson }: { lesson: Lesson }) {
  const { s } = useStrings()
  const { data } = useProgress()
  const letters = lettersOf(lesson)
  const letterId = useRoute()[2]
  const index = Math.max(0, letters.findIndex((l) => l.id === letterId))
  const letter = letters[index]!
  const next = letters[index + 1]
  const title = s.lesson(letter.kind === 'vowel' ? s.vowels : s.consonants, lesson.index)
  const to = (id: string) => `#/write/${lesson.id}/${id}`

  return (
    <div className={`write ${letter.kind}`}>
      <div className="page-head">
        <a href="#/">← {s.back}</a>
        <h1>{s.write}: {title}</h1>
      </div>
      <nav className="strip" aria-label={title}>
        {letters.map((l) => {
          const done = canWrite(data, l.id)
          return (
            <a key={l.id} href={to(l.id)} lang="ko" aria-label={done ? `${l.char}, ${s.writtenMark}` : l.char} aria-current={l.id === letter.id ? 'true' : undefined}>
              {l.char}
              {done && <span className="mark" />}
            </a>
          )
        })}
      </nav>
      <LetterWriting key={letter.id} letter={letter} nextHref={next ? to(next.id) : `#/quiz/${lesson.id}`} nextLabel={next ? s.next : s.toQuiz} />
    </div>
  )
}

/** Mỗi chữ mở ra luôn bắt đầu bằng tô theo mẫu. */
function LetterWriting({ letter, nextHref, nextLabel }: { letter: Letter; nextHref: string; nextLabel: string }) {
  const { s } = useStrings()
  const [mode, setMode] = useState<WriteMode>('trace')
  const [round, setRound] = useState(0)
  return (
    <>
      <div className="choices modes" role="radiogroup" aria-label={s.write}>
        {MODES.map((m) => (
          <label key={m}>
            <input type="radio" name="write-mode" checked={m === mode} onChange={() => setMode(m)} />
            <span>{s.writeModes[m]}</span>
          </label>
        ))}
      </div>
      <Practice
        key={`${mode}-${round}`}
        letter={letter}
        mode={mode}
        onRedo={() => setRound(round + 1)}
        onFree={() => setMode('free')}
        nextHref={nextHref}
        nextLabel={nextLabel}
      />
    </>
  )
}

function Practice(props: {
  letter: Letter
  mode: WriteMode
  onRedo(): void
  onFree(): void
  nextHref: string
  nextLabel: string
}) {
  const { letter, mode, onRedo, onFree, nextHref, nextLabel } = props
  const { s } = useStrings()
  const { addWriting } = useProgress()
  const [strokes, setStrokes] = useState(STROKES[letter.id]!)
  const [done, setDone] = useState(0)
  const [misses, setMisses] = useState(0)
  /** Số lần sai liên tiếp ở nét đang viết */
  const [tries, setTries] = useState(0)
  const [miss, setMiss] = useState<{ why: Miss; stroke: Stroke } | null>(null)
  const [demo, setDemo] = useState(false)
  const finished = done === strokes.length
  const total = strokes.length

  const onStroke = (stroke: Stroke) => {
    // Chạm nhầm thì bỏ qua, không tính là sai.
    if (lengthOf(stroke) < 3) return
    const accept = (plan: Stroke[]) => {
      setStrokes(plan)
      setDone(done + 1)
      setTries(0)
      setMiss(null)
      if (done + 1 === plan.length) addWriting({ letterId: letter.id, mode, misses, at: new Date().toISOString() })
    }
    const grade = gradeStroke(stroke, strokes, done, mode)
    if (grade.ok) return accept(strokes)
    const split = SPLIT_STROKES[letter.id]
    if (split && gradeStroke(stroke, split, done, mode).ok) return accept(split)
    setMisses(misses + 1)
    setTries(tries + 1)
    setMiss({ why: grade.miss, stroke })
  }

  const shown = mode === 'free' && tries >= SHOW_AFTER
  const hint = mode === 'trace' || shown ? 'stroke' : tries > 0 ? 'dot' : 'none'
  const message = finished
    ? mode === 'trace' ? s.traceDone : misses === 0 ? s.freeDone : s.freeDoneMissed(misses)
    : miss
      ? shown ? `${s.misses[miss.why]} ${s.freeHint}` : s.misses[miss.why]
      : done > 0 ? s.strokeOk(done + 1, total) : mode === 'trace' ? s.traceStart : s.freeStart

  return (
    <div className="write-main">
      <WritingPad
        label={s.padLabel(letter.char)}
        strokes={strokes}
        done={done}
        ghost={mode === 'trace'}
        hint={hint}
        missed={miss?.stroke ?? null}
        demo={demo}
        onDemoEnd={() => setDemo(false)}
        onStart={() => setMiss(null)}
        onStroke={onStroke}
      />
      <div className="write-side">
        <div className="talk small" aria-live="polite">
          <Octopus key={finished ? 'done' : 'writing'} mood={finished ? 'happy' : miss ? 'sad' : 'idle'} />
          <p className="bubble">{message}</p>
        </div>
        {mode === 'trace' && <StrokeOrder title={s.strokeOrder} strokes={strokes} done={done} strokeLabel={(i) => s.strokeOf(i, total)} />}
        <div className="write-tools">
          <ListenButton text={letter.spoken} label={s.listen} />
          <button type="button" className="btn small ghost" disabled={demo} onClick={() => setDemo(true)}>{s.demo}</button>
          <button type="button" className="btn small ghost" onClick={onRedo}>{s.redo}</button>
        </div>
        <div className="pager">
          {finished && mode === 'trace' && <button type="button" className="btn" onClick={onFree}>{s.toFree}</button>}
          <a className={finished && mode === 'free' ? 'btn' : 'btn ghost'} href={nextHref}>{nextLabel}</a>
        </div>
      </div>
    </div>
  )
}
