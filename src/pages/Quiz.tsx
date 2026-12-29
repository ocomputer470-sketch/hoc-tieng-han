import { useEffect, useRef, useState } from 'react'
import { ListenButton } from '../components/ListenButton'
import { LESSONS, lettersOf } from '../content/lessons'
import { LETTERS } from '../content/letters'
import type { Letter } from '../content/types'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'
import { makeQuiz, QUIZ_LENGTH, type Question, type QuizStyle } from '../quiz/quiz'
import { canHear, speak, useSpeechStatus } from '../speech/speech'

const STYLES: QuizStyle[] = ['mix', 'look', 'listen']

export function Quiz({ initialScope }: { initialScope?: string }) {
  const { s } = useStrings()
  const { addAnswer } = useProgress()
  const audible = canHear(useSpeechStatus())

  const scopes: { id: string; name: string; letters: Letter[] }[] = [
    { id: 'all', name: s.all, letters: LETTERS },
    { id: 'vowels', name: s.vowels, letters: LETTERS.filter((l) => l.kind === 'vowel') },
    { id: 'consonants', name: s.consonants, letters: LETTERS.filter((l) => l.kind === 'consonant') },
    ...LESSONS.map((l) => ({
      id: l.id,
      name: s.lesson(l.kind === 'vowel' ? s.vowels : s.consonants, l.index),
      letters: lettersOf(l),
    })),
  ]

  const [scopeId, setScopeId] = useState(scopes.some((x) => x.id === initialScope) ? initialScope! : 'all')
  const [chosenStyle, setStyle] = useState<QuizStyle>('mix')
  const style: QuizStyle = audible ? chosenStyle : 'look'
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<Letter[]>([])

  const scope = scopes.find((x) => x.id === scopeId)!

  // Đọc ngay trong lúc xử lý cú bấm, vì iPhone chặn âm thanh tự phát.
  const play = (q: Question | undefined) => {
    if (q?.mode === 'listen') speak(q.letter.spoken)
  }

  const begin = (letters: Letter[], length = QUIZ_LENGTH) => {
    const quiz = makeQuiz(letters, style, length)
    setQuestions(quiz)
    setIndex(0)
    setPicks([])
    play(quiz[0])
    window.scrollTo(0, 0)
  }

  if (!questions) {
    return (
      <div className="quiz-setup">
        <div className="page-head">
          <a href="#/">← {s.back}</a>
          <h1>{s.quiz}</h1>
        </div>
        <fieldset>
          <legend>{s.scope}</legend>
          <div className="choices">
            {scopes.map((x) => (
              <label key={x.id}>
                <input type="radio" name="scope" checked={x.id === scopeId} onChange={() => setScopeId(x.id)} />
                <span>{x.name}</span>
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
        <button type="button" className="btn wide" onClick={() => begin(scope.letters)}>{s.begin(QUIZ_LENGTH)}</button>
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
      key={index}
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
    />
  )
}

function QuestionView(props: {
  question: Question
  number: number
  total: number
  onPick(letter: Letter): void
  onNext(): void
}) {
  const { question, number, total, onPick, onNext } = props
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
