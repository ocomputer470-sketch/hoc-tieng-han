import { useEffect } from 'react'
import { ListenButton } from '../components/ListenButton'
import { lettersOf } from '../content/lessons'
import { REGIONS } from '../content/regions'
import type { Lesson } from '../content/types'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'
import { useRoute } from '../router'
import { useTool } from './useTool'

export function Learn({ lesson }: { lesson: Lesson }) {
  const { lang, s } = useStrings()
  const { markSeen } = useProgress()
  const { tool } = useTool()
  const letters = lettersOf(lesson)
  const letterId = useRoute()[2]
  const index = Math.max(0, letters.findIndex((l) => l.id === letterId))
  const letter = letters[index]!
  const prev = letters[index - 1]
  const next = letters[index + 1]
  const kindName = letter.kind === 'vowel' ? s.vowels : s.consonants
  const to = (id: string) => `#/learn/${lesson.id}/${id}`

  useEffect(() => {
    markSeen(letter.id)
  }, [letter.id])

  return (
    <div className={`learn ${letter.kind}`}>
      <div className="page-head">
        <a href="#/place/alphabet">← {REGIONS[0]!.title[lang]}</a>
        <h1>{s.lesson(kindName, lesson.index)}</h1>
      </div>
      <nav className="strip" aria-label={s.lesson(kindName, lesson.index)}>
        {letters.map((l) => (
          <a key={l.id} href={to(l.id)} lang="ko" aria-current={l.id === letter.id ? 'true' : undefined}>{l.char}</a>
        ))}
      </nav>

      <article className="card">
        <div className="card-letter">
          <span className="glyph" lang="ko">{letter.char}</span>
          <a className="btn small" href={`#/write/${lesson.id}/${letter.id}`}>{tool === 'type' ? s.typeThis : s.writeThis}</a>
        </div>
        <div className="card-body">
          <dl>
            <div><dt>{s.soundLabel}</dt><dd className="sound">{letter.sound[lang]}</dd></div>
            <div>
              <dt>{s.nameLabel}</dt>
              <dd lang="ko" className="with-listen">{letter.name}{letter.kind === 'consonant' && <ListenButton text={letter.name} />}</dd>
            </div>
          </dl>
          <div className="talk small">
            <Octopus />
            <p className="bubble">{letter.hint[lang]}</p>
          </div>
          <div className="say">
            <ListenButton text={letter.spoken} label={s.listen} big />
            {letter.kind === 'consonant' && (
              <span lang="ko">{letter.id === 'c-ieung' ? s.silentWithA : s.withA(letter.char, letter.spoken)}</span>
            )}
          </div>
          <div className="example">
            <h2>{s.exampleLabel}</h2>
            <p className="with-listen">
              <span className="word" lang="ko">
                {letter.example.word}
              </span>
              <ListenButton text={letter.example.word} />
            </p>
            <p>{letter.example.roman}{lang !== 'ko' && <>, {letter.example.meaning[lang]}</>}</p>
          </div>
        </div>
      </article>

      <div className="pager">
        {prev ? <a className="btn ghost" href={to(prev.id)}>{s.prev}</a> : <span />}
        {next ? <a className="btn" href={to(next.id)}>{s.next}</a> : <a className="btn" href={`#/quiz/${lesson.id}`}>{s.toQuiz}</a>}
      </div>
    </div>
  )
}
