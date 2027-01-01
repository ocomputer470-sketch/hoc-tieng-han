import { useState } from 'react'
import { ListenButton } from '../components/ListenButton'
import { lettersOf } from '../content/lessons'
import { REGIONS } from '../content/regions'
import type { Lesson, Letter } from '../content/types'
import { has, stockOf } from '../forge/bag'
import { getItem } from '../forge/items'
import { useForgeStrings } from '../forge/strings'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'
import type { Tool } from '../progress/store'
import { canType, canWrite } from '../progress/status'
import { useRoute } from '../router'
import { TypingPractice, type TypeMode } from '../typing/TypingPractice'
import { gradeStroke, lengthOf, type Miss, type WriteMode } from '../writing/grade'
import { SPLIT_STROKES, STROKES, type Stroke } from '../writing/strokes'
import { StrokeOrder, WritingPad } from '../writing/WritingPad'
import { ToolHint } from './ToolHint'
import { useTool } from './useTool'

/** Tự viết sai một nét bấy nhiêu lần thì hiện nét mẫu. */
const SHOW_AFTER = 2

export function Write({ lesson }: { lesson: Lesson }) {
  const { lang, s } = useStrings()
  const { data } = useProgress()
  const { tool, chosen, setTool } = useTool()
  const letters = lettersOf(lesson)
  const letterId = useRoute()[2]
  const index = Math.max(0, letters.findIndex((l) => l.id === letterId))
  const letter = letters[index]!
  const next = letters[index + 1]
  const title = s.lesson(letter.kind === 'vowel' ? s.vowels : s.consonants, lesson.index)
  const to = (id: string) => `#/write/${lesson.id}/${id}`
  const [isDone, mark] = tool === 'type' ? [canType, s.typedMark] : [canWrite, s.writtenMark]
  const nav = { letter, nextHref: next ? to(next.id) : `#/quiz/${lesson.id}`, nextLabel: next ? s.next : s.toQuiz }

  return (
    <div className={`write ${letter.kind}`}>
      <div className="page-head">
        <a href="#/place/alphabet">← {REGIONS[0]!.title[lang]}</a>
        <h1>{tool === 'type' ? s.typing : s.write}: {title}</h1>
      </div>
      <nav className="strip" aria-label={title}>
        {letters.map((l) => {
          const done = isDone(data, l.id)
          return (
            <a key={l.id} href={to(l.id)} lang="ko" aria-label={done ? `${l.char}, ${mark}` : l.char} aria-current={l.id === letter.id ? 'true' : undefined}>
              {l.char}
              {done && <span className="mark" />}
            </a>
          )
        })}
      </nav>
      <Tabs<Tool> name="tool" label={s.tool} options={s.tools} value={tool} onChange={setTool} />
      {/* Giữ cả hai, chỉ ẩn một bên, để đổi qua lại không mất phần đang làm dở. */}
      <div key={letter.id}>
        <div hidden={tool !== 'type'}><LetterTyping {...nav} active={tool === 'type'} /></div>
        <div hidden={tool !== 'hand'}><LetterWriting {...nav} /></div>
      </div>
      {!chosen && <ToolHint tool={tool} onSwitch={setTool} />}
    </div>
  )
}

function Tabs<T extends string>(props: { name: string; label: string; options: Record<T, string>; value: T; onChange(value: T): void }) {
  const { name, label, options, value, onChange } = props
  return (
    <div className="choices modes" role="radiogroup" aria-label={label}>
      {(Object.keys(options) as T[]).map((o) => (
        <label key={o}>
          <input type="radio" name={name} checked={o === value} onChange={() => onChange(o)} />
          <span>{options[o]}</span>
        </label>
      ))}
    </div>
  )
}

interface LetterNav {
  letter: Letter
  nextHref: string
  nextLabel: string
}

/** Mỗi chữ mở ra luôn bắt đầu bằng tô theo mẫu. */
function LetterWriting(nav: LetterNav) {
  const { s } = useStrings()
  const [mode, setMode] = useState<WriteMode>('trace')
  const [round, setRound] = useState(0)
  return (
    <>
      <Tabs<WriteMode> name="write-mode" label={s.write} options={s.writeModes} value={mode} onChange={setMode} />
      <Practice key={`${mode}-${round}`} {...nav} mode={mode} onRedo={() => setRound(round + 1)} onFree={() => setMode('free')} />
    </>
  )
}

/** Mỗi chữ mở ra luôn bắt đầu bằng gõ có chỉ phím. */
function LetterTyping({ active, ...nav }: LetterNav & { active: boolean }) {
  const { s } = useStrings()
  const [mode, setMode] = useState<TypeMode>('type')
  const [round, setRound] = useState(0)
  return (
    <>
      <Tabs<TypeMode> name="type-mode" label={s.typing} options={s.typeModes} value={mode} onChange={setMode} />
      <TypingPractice key={`${mode}-${round}`} {...nav} active={active} mode={mode} onRedo={() => setRound(round + 1)} onFree={() => setMode('type-free')} />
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
  const f = useForgeStrings()
  const { data, addWriting } = useProgress()
  const pencil = mode === 'free' && has(stockOf(data.forge, getItem('pencil')!))
  /** Nét được bút của vua Elf chỉ, mỗi lần viết một nét */
  const [helpAt, setHelpAt] = useState<number | null>(null)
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
      // Có bút giúp thì không tính là tự viết được.
      if (done + 1 === plan.length && helpAt === null) addWriting({ letterId: letter.id, mode, misses, at: new Date().toISOString() })
    }
    const grade = gradeStroke(stroke, strokes, done, mode)
    if (grade.ok) return accept(strokes)
    const split = SPLIT_STROKES[letter.id]
    if (split && gradeStroke(stroke, split, done, mode).ok) return accept(split)
    setMisses(misses + 1)
    setTries(tries + 1)
    setMiss({ why: grade.miss, stroke })
  }

  const helped = helpAt === done && !finished
  const shown = mode === 'free' && (helped || tries >= SHOW_AFTER)
  const hint = mode === 'trace' || shown ? 'stroke' : tries > 0 ? 'dot' : 'none'
  const message = finished
    ? mode === 'trace' ? s.traceDone : helpAt !== null ? f.strokeDone : misses === 0 ? s.freeDone : s.freeDoneMissed(misses)
    : miss
      ? shown ? `${s.misses[miss.why]} ${s.freeHint}` : s.misses[miss.why]
      : helped ? f.strokeShown : done > 0 ? s.strokeOk(done + 1, total) : mode === 'trace' ? s.traceStart : s.freeStart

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
          {pencil && helpAt === null && !finished && <button type="button" className="btn small ghost" onClick={() => setHelpAt(done)}>{f.showStroke}</button>}
        </div>
        <div className="pager">
          {finished && mode === 'trace' && <button type="button" className="btn" onClick={onFree}>{s.toFree}</button>}
          <a className={finished && mode === 'free' ? 'btn' : 'btn ghost'} href={nextHref}>{nextLabel}</a>
        </div>
      </div>
    </div>
  )
}
