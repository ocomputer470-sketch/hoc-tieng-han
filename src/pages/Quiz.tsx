import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ListenButton } from '../components/ListenButton'
import { LESSONS, lettersOf } from '../content/lessons'
import { getLetter } from '../content/letters'
import type { Letter } from '../content/types'
import { has, stockOf } from '../forge/bag'
import { getItem } from '../forge/items'
import { pausedQuiz, savePaused } from '../forge/recent'
import { useForgeStrings } from '../forge/strings'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'
import { makeQuiz, QUIZ_LENGTH, type Question, type QuizStyle } from '../quiz/quiz'
import { canHear, speak, useSpeechStatus } from '../speech/speech'

const STYLES: QuizStyle[] = ['mix', 'look', 'listen']

export function Quiz({ initialScope }: { initialScope?: string }) {
  const { s } = useStrings()
  const f = useForgeStrings()
  const { data, addAnswer, addForge } = useProgress()
  const cards = stockOf(data.forge, getItem('card')!)
  const bed = has(stockOf(data.forge, getItem('bed')!))
  const [paused, setPaused] = useState(pausedQuiz)
  /** Mỗi bài đổi được một câu bằng thẻ bài */
  const [swapped, setSwapped] = useState(false)
  const audible = canHear(useSpeechStatus())

  // Đường dẫn không ghi bài nào thì chọn sẵn tất cả.
  const [picked, setPicked] = useState(() => (LESSONS.some((l) => l.id === initialScope) ? [initialScope!] : LESSONS.map((l) => l.id)))
  const [chosenStyle, setStyle] = useState<QuizStyle>('mix')
  const style: QuizStyle = audible ? chosenStyle : 'look'
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<Letter[]>([])

  const everything = picked.length === LESSONS.length
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  // Đọc ngay trong lúc xử lý cú bấm, vì iPhone chặn âm thanh tự phát.
  const play = (q: Question | undefined) => {
    if (q?.mode === 'listen') speak(q.letter.spoken)
  }

  const begin = (letters: Letter[], length = QUIZ_LENGTH) => {
    const quiz = makeQuiz(letters, style, length)
    setQuestions(quiz)
    setIndex(0)
    setPicks([])
    setSwapped(false)
    play(quiz[0])
    window.scrollTo(0, 0)
  }

  const swap = () => {
    const current = questions![index]!
    const others = LESSONS.filter((l) => picked.includes(l.id)).flatMap(lettersOf).filter((l) => l.id !== current.letter.id)
    const [other] = makeQuiz(others, style, 1)
    if (!other) return
    addForge([{ kind: 'used', item: 'card', at: new Date().toISOString() }])
    setSwapped(true)
    setQuestions(questions!.map((q, i) => (i === index ? other : q)))
    play(other)
  }

  const rest = () => {
    const saved = { questions: questions!.map((q) => ({ letter: q.letter.id, mode: q.mode, options: q.options.map((o) => o.id) })), picks: picks.map((p) => p.id) }
    savePaused(saved)
    setPaused(saved)
    setQuestions(null)
    window.scrollTo(0, 0)
  }

  const resume = () => {
    const quiz = paused!.questions.map((q) => ({ letter: getLetter(q.letter), mode: audible ? q.mode : ('look' as const), options: q.options.map(getLetter) }))
    setQuestions(quiz)
    setPicks(paused!.picks.map(getLetter))
    setIndex(paused!.picks.length)
    setSwapped(false)
    savePaused(null)
    setPaused(null)
    play(quiz[paused!.picks.length])
    window.scrollTo(0, 0)
  }

  if (!questions) {
    return (
      <div className="quiz-setup">
        <div className="page-head">
          <a href="#/">← {s.back}</a>
          <h1>{s.quiz}</h1>
        </div>
        {bed && paused && <button type="button" className="btn wide" onClick={resume}>{f.resume(paused.picks.length + 1, paused.questions.length)}</button>}
        <fieldset>
          <legend>{s.scope}</legend>
          <p className="fine">{s.mixLead}</p>
          <div className="choices">
            <label>
              <input type="checkbox" checked={everything} onChange={() => setPicked(everything ? [] : LESSONS.map((l) => l.id))} />
              <span>{s.all}</span>
            </label>
            {LESSONS.map((l) => (
              <label key={l.id}>
                <input type="checkbox" checked={picked.includes(l.id)} onChange={() => toggle(l.id)} />
                <span>{s.lesson(l.kind === 'vowel' ? s.vowels : s.consonants, l.index)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{s.style}</legend>
          <div className="choices">
            {STYLES.map((x) => (
              <label key={x}>
                <input type="radio" name="style" checked={x === style} disabled={!audible && x !== 'look'} onChange={() => setStyle(x)} />
                <span>{s.styles[x]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button type="button" className="btn wide" disabled={picked.length === 0} onClick={() => begin(LESSONS.filter((l) => picked.includes(l.id)).flatMap(lettersOf))}>
          {picked.length ? s.begin(QUIZ_LENGTH) : s.pickOne}
        </button>
      </div>
    )
  }

  const question = questions[index]
  if (!question) {
    const missed = [...new Set(questions.filter((q, i) => picks[i]!.id !== q.letter.id).map((q) => q.letter))]
    const right = questions.filter((q, i) => picks[i]!.id === q.letter.id).length
    return (
      <Result
        right={right}
        total={questions.length}
        missed={missed}
        onRetry={() => begin(missed, Math.min(QUIZ_LENGTH, Math.max(4, missed.length * 2)))}
        onAgain={() => setQuestions(null)}
      />
    )
  }

  return (
    <QuestionView
      key={`${index}-${question.letter.id}-${question.mode}`}
      question={question}
      number={index + 1}
      total={questions.length}
      onPick={(picked) => {
        setPicks((p) => [...p, picked])
        addAnswer({
          letterId: question.letter.id,
          mode: question.mode,
          chosenId: picked.id,
          correct: picked.id === question.letter.id,
          at: new Date().toISOString(),
        })
      }}
      onNext={() => {
        setIndex(index + 1)
        play(questions[index + 1])
      }}
    >
      {has(cards) && !swapped && <button type="button" className="btn small ghost" onClick={swap}>{f.swap(cards.left)}</button>}
      {bed && <button type="button" className="btn small ghost" onClick={rest}>{f.rest}</button>}
    </QuestionView>
  )
}

function QuestionView(props: {
  question: Question
  number: number
  total: number
  onPick(letter: Letter): void
  onNext(): void
  /** Đồ trợ giúp, chỉ hiện khi chưa trả lời */
  children: ReactNode
}) {
  const { question, number, total, onPick, onNext, children } = props
  const { letter, mode, options } = question
  const { lang, s } = useStrings()
  const [picked, setPicked] = useState<Letter | null>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  const pick = (l: Letter) => {
    if (picked) return
    setPicked(l)
    onPick(l)
  }

  useEffect(() => {
    if (picked) nextRef.current?.focus()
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

  const ask = mode === 'look' ? s.askLook : letter.kind === 'vowel' ? s.askVowel : s.askConsonant

  return (
    <div className={`quiz ${letter.kind}`}>
      <div className="page-head">
        <a href="#/">← {s.back}</a>
        <p>{s.progress(number, total)}</p>
      </div>
      <progress value={number} max={total} aria-label={s.progress(number, total)} />
      <h1>{ask}</h1>
      <div className="prompt">
        {mode === 'look' ? <span className="glyph" lang="ko">{letter.char}</span> : <ListenButton text={letter.spoken} label={s.replay} big />}
      </div>
      <div className="options">
        {options.map((o) => {
          const state = !picked ? '' : o.id === letter.id ? 'right' : o.id === picked.id ? 'wrong' : 'dim'
          return (
            <button key={o.id} type="button" className={`option ${mode} ${state}`} disabled={!!picked} onClick={() => pick(o)}>
              {mode === 'look' ? o.sound[lang] : <span lang="ko">{o.char}</span>}
            </button>
          )
        })}
      </div>
      <div className="feedback talk" aria-live="polite">
        <Octopus key={picked ? 'answered' : 'waiting'} mood={!picked ? 'idle' : picked.id === letter.id ? 'happy' : 'sad'} />
        {picked && (
          <div className="bubble">
            <p className={picked.id === letter.id ? 'verdict ok' : 'verdict no'}>
              {picked.id === letter.id ? s.right : s.wrong(letter.char, letter.sound[lang])}
            </p>
            <p>{letter.hint[lang]}</p>
          </div>
        )}
      </div>
      {!picked && <div className="helpers">{children}</div>}
      {picked && (
        <div className="after">
          {mode === 'look' && <ListenButton text={letter.spoken} label={s.listen} />}
          <button ref={nextRef} type="button" className="btn" onClick={onNext}>{number === total ? s.finish : s.nextQuestion}</button>
        </div>
      )}
    </div>
  )
}

function Result(props: { right: number; total: number; missed: Letter[]; onRetry(): void; onAgain(): void }) {
  const { lang, s } = useStrings()
  const { right, total, missed, onRetry, onAgain } = props
  return (
    <div className="result">
      <div className="talk">
        <Octopus mood={right * 2 >= total ? 'happy' : 'sad'} />
        <h1>{s.score(right, total)}</h1>
      </div>
      {missed.length === 0 ? (
        <p>{s.allRight}</p>
      ) : (
        <>
          <h2>{s.review}</h2>
          <ul className="missed">
            {missed.map((l) => (
              <li key={l.id} className={l.kind}>
                <span className="glyph" lang="ko">{l.char}</span>
                <span><strong>{l.sound[lang]}</strong> {l.hint[lang]}</span>
                <ListenButton text={l.spoken} />
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="result-actions">
        {missed.length > 0 && <button type="button" className="btn" onClick={onRetry}>{s.retryWrong}</button>}
        <button type="button" className={missed.length > 0 ? 'btn ghost' : 'btn'} onClick={onAgain}>{s.again}</button>
        <a className="btn ghost" href="#/">{s.back}</a>
      </div>
    </div>
  )
}
