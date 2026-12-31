import { LESSONS, lettersOf } from '../content/lessons'
import { LETTERS } from '../content/letters'
import type { LetterKind } from '../content/types'
import { useStrings } from '../i18n/useStrings'
import { LESSON_ICONS } from '../pixel/icons'
import { Octopus } from '../pixel/Octopus'
import { Pixel } from '../pixel/Pixel'
import { useProgress } from '../progress/ProgressContext'
import { canType, canWrite, letterStatus } from '../progress/status'
import { Account } from '../sync/Account'
import { useTool } from './useTool'

export function Home() {
  const { s } = useStrings()
  const { data } = useProgress()
  const { tool } = useTool()
  const status = new Map(LETTERS.map((l) => [l.id, letterStatus(data, l.id)]))
  const known = LETTERS.filter((l) => status.get(l.id) === 'known').length
  const started = LETTERS.some((l) => status.get(l.id) !== 'new')
  const written = LETTERS.filter((l) => canWrite(data, l.id)).length
  const typed = LETTERS.filter((l) => canType(data, l.id)).length
  const nextLesson =
    LESSONS.find((l) => l.letterIds.some((id) => status.get(id) === 'new')) ??
    LESSONS.find((l) => l.letterIds.some((id) => status.get(id) !== 'known')) ??
    LESSONS[0]!

  const column = (kind: LetterKind) => {
    const title = kind === 'vowel' ? s.vowels : s.consonants
    return (
      <section className={`column ${kind}`}>
        <h2>{title}</h2>
        {LESSONS.filter((l) => l.kind === kind).map((lesson) => (
          <article key={lesson.id} className="lesson">
            <h3><Pixel rows={LESSON_ICONS[lesson.id]!} /> {s.lesson(title, lesson.index)}</h3>
            <ul className="tiles">
              {lettersOf(lesson).map((l) => {
                const st = status.get(l.id)!
                return (
                  <li key={l.id}>
                    <a className={`tile ${st}`} href={`#/learn/${lesson.id}/${l.id}`} aria-label={`${l.char}, ${s.status[st]}`}>
                      <span lang="ko">{l.char}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
            <div className="lesson-actions">
              <a className="btn small" href={`#/learn/${lesson.id}`}>{s.study}</a>
              <a className="btn small ghost" href={`#/write/${lesson.id}`}>{tool === 'type' ? s.typing : s.write}</a>
              <a className="btn small ghost" href={`#/quiz/${lesson.id}`}>{s.quiz}</a>
            </div>
          </article>
        ))}
      </section>
    )
  }

  return (
    <>
      <section className="intro">
        <h1>{s.homeTitle}</h1>
        <div className="talk">
          <Octopus mood={known === LETTERS.length ? 'happy' : 'idle'} />
          <p className="bubble">{s.homeLead}</p>
        </div>
        <div className="intro-actions">
          <a className="btn" href={`#/learn/${nextLesson.id}`}>{started ? s.resume : s.start}</a>
          <a className="btn ghost" href="#/quiz">{s.quizAll}</a>
        </div>
        <p className="count">{s.known(known, LETTERS.length)}</p>
        <progress value={known} max={LETTERS.length} aria-label={s.known(known, LETTERS.length)} />
        {written > 0 && <p className="count written">{s.written(written, LETTERS.length)}</p>}
        {typed > 0 && <p className="count written">{s.typedCount(typed, LETTERS.length)}</p>}
        <Account />
      </section>
      <div className="columns">
        {column('vowel')}
        {column('consonant')}
      </div>
      <p className="legend">
        <span className="key new" /> {s.status.new}
        <span className="key learning" /> {s.status.learning}
        <span className="key known" /> {s.status.known}
        <span className="legend-text">{s.legend}</span>
      </p>
    </>
  )
}
