import { LESSONS } from '../content/lessons'
import { LETTERS } from '../content/letters'
import { canTravel, stockOf, weakLetters } from '../forge/bag'
import { getItem } from '../forge/items'
import { useForgeStrings } from '../forge/strings'
import { useStrings } from '../i18n/useStrings'
import { WorldMap } from '../map/WorldMap'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'
import { letterStatus } from '../progress/status'

export function Home() {
  const { s } = useStrings()
  const f = useForgeStrings()
  const { data } = useProgress()
  const travel = canTravel(data.forge)
  const weak = stockOf(data.forge, getItem('map')!).made ? weakLetters(data).length : 0
  const status = new Map(LETTERS.map((l) => [l.id, letterStatus(data, l.id)]))
  const known = LETTERS.filter((l) => status.get(l.id) === 'known').length
  const started = LETTERS.some((l) => status.get(l.id) !== 'new')
  const next =
    LESSONS.find((l) => l.letterIds.some((id) => status.get(id) === 'new')) ??
    LESSONS.find((l) => l.letterIds.some((id) => status.get(id) !== 'known'))
  // Vào thẳng chữ đang học dở, không bắt đầu lại từ chữ đầu bài.
  const letterId = next?.letterIds.find((id) => status.get(id) === 'new') ?? next?.letterIds.find((id) => status.get(id) !== 'known')
  const nextName = next && s.lesson(next.kind === 'vowel' ? s.vowels : s.consonants, next.index)

  return (
    <>
      <section className="intro">
        <h1>{s.homeTitle}</h1>
        <div className="talk small">
          <Octopus mood={next ? 'idle' : 'happy'} />
          <p className="bubble">{!nextName ? s.homeDone : started ? s.homeResume(nextName) : s.homeStart(nextName)}{!travel && ` ${f.mapNote}`}</p>
        </div>
        <div className="intro-actions">
          {next && <a className="btn" href={`#/learn/${next.id}/${letterId}`}>{started ? s.resume : s.start}</a>}
          <a className={next ? 'btn ghost' : 'btn'} href="#/quiz">{s.mix}</a>
          <a className="btn ghost" href="#/forge">{f.toForge}</a>
        </div>
      </section>
      <WorldMap known={known} total={LETTERS.length} tag={weak > 0 ? f.weakTag(weak) : next && (started ? s.resume : s.start)} locked={!travel} />
    </>
  )
}
