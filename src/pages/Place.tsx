import { LESSONS, lettersOf } from '../content/lessons'
import { LETTERS } from '../content/letters'
import { REGIONS, type Region } from '../content/regions'
import type { LetterKind } from '../content/types'
import { useStrings } from '../i18n/useStrings'
import { Scene } from '../map/WorldMap'
import { canTravel, stockOf, weakLetters } from '../forge/bag'
import { getItem } from '../forge/items'
import { useForgeStrings } from '../forge/strings'
import { LESSON_ICONS } from '../pixel/icons'
import { Octopus } from '../pixel/Octopus'
import { Pixel } from '../pixel/Pixel'
import { useProgress } from '../progress/ProgressContext'
import { canType, canWrite, letterStatus } from '../progress/status'
import { Locked, SiteList } from './Sites'
import { useTool } from './useTool'

/** Trang của một vùng trên bản đồ. */
export function Place({ region }: { region: Region }) {
  const { lang, s } = useStrings()
  const f = useForgeStrings()
  const { data } = useProgress()
  const sites = region.id === 'first-sentences' || region.id === 'daily-life' ? region.id : null
  const locked = !region.ready && !canTravel(data.forge)
  return (
    <>
      <div className="page-head"><a href="#/">← {s.toMap}</a></div>
      <Scene region={REGIONS.indexOf(region)} />
      <section className="place-intro">
        <h1>{region.title[lang]}</h1>
        <p>{region.place[lang]}. {region.goal[lang]}</p>
        {!region.ready && !locked && (
          <div className="talk small">
            <Octopus />
            <p className="bubble">{sites ? f.lessonsLater : s.placeEmpty}</p>
          </div>
        )}
      </section>
      {locked ? <Locked /> : sites && <SiteList region={sites} />}
      {region.ready && <Alphabet />}
      <section className="soon">
        <h2>{s.notReady}</h2>
        <ul>{region.soon.map((x) => <li key={x.vi}>{x[lang]}</li>)}</ul>
      </section>
    </>
  )
}

function Alphabet() {
  const { s } = useStrings()
  const { data } = useProgress()
  const { tool } = useTool()
  const f = useForgeStrings()
  const weak = new Set(stockOf(data.forge, getItem('map')!).made ? weakLetters(data) : [])
  const status = new Map(LETTERS.map((l) => [l.id, letterStatus(data, l.id)]))
  const known = LETTERS.filter((l) => status.get(l.id) === 'known').length
  const written = LETTERS.filter((l) => canWrite(data, l.id)).length
  const typed = LETTERS.filter((l) => canType(data, l.id)).length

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
                      {weak.has(l) && <span className="weak-mark" />}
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
      <div className="place-progress">
        <p className="count">{s.known(known, LETTERS.length)}</p>
        <progress value={known} max={LETTERS.length} aria-label={s.known(known, LETTERS.length)} />
        {written > 0 && <p className="count written">{s.written(written, LETTERS.length)}</p>}
        {typed > 0 && <p className="count written">{s.typedCount(typed, LETTERS.length)}</p>}
        {weak.size > 0 && <p className="count written"><span className="weak-mark" /> {f.weak([...weak].map((l) => l.char).join(', '))}</p>}
        <a className="btn forge-link" href="#/forge">{f.enter}</a>
      </div>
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
