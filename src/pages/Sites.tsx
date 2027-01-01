import { useState, type CSSProperties } from 'react'
import { REGIONS } from '../content/regions'
import { makeAsks, type Ask } from '../forge/asks'
import { canTravel, has, learned, missingLetters, stockOf } from '../forge/bag'
import { Challenge, Failed, playAsk } from '../forge/Challenge'
import { DOOR, HARD_DOOR, PEOPLE } from '../forge/icons'
import { ItemIcon } from '../forge/ItemIcon'
import { BASICS, getItem } from '../forge/items'
import { cleared, rewards, SITES, type Site } from '../forge/sites'
import { useForgeStrings } from '../forge/strings'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { Pixel } from '../pixel/Pixel'
import { useProgress } from '../progress/ProgressContext'
import { canHear, useSpeechStatus } from '../speech/speech'
import { nameOf } from './Forge'
import { useTool } from './useTool'

const ICONS: Record<Site['icon'], string[]> = { door: DOOR, 'hard-door': HARD_DOOR, ...PEOPLE }
const SiteIcon = ({ site }: { site: Site }) => <span className="site-icon" style={{ color: site.tint } as CSSProperties}><Pixel rows={ICONS[site.icon]} /></span>

/** Chưa đủ đồ cơ bản nên chưa đi tới vùng này được. */
export function Locked() {
  const { lang } = useStrings()
  const f = useForgeStrings()
  const { data } = useProgress()
  return (
    <section className="locked">
      <h2>{f.locked}</h2>
      <div className="talk small"><Octopus /><p className="bubble">{f.lockedLead}</p></div>
      <ul className="items">
        {BASICS.map((i) => {
          const made = stockOf(data.forge, i).made
          const missing = missingLetters(data, i)
          return (
            <li key={i.id} className={`item ${made ? 'have' : ''}`}>
              <ItemIcon item={i} />
              <div className="item-name">
                <h3><span lang="ko">{i.word}</span>{lang !== 'ko' && <small>{i.name[lang]}</small>}</h3>
                <p className="fine">{made ? f.forever : missing.length ? f.missing(missing.map((l) => l.char).join(', ')) : f.canForge}</p>
              </div>
            </li>
          )
        })}
      </ul>
      <a className="btn" href="#/forge">{f.enter}</a>
    </section>
  )
}

/** Các cửa hoặc các yêu cầu ở một vùng. */
export function SiteList({ region }: { region: Site['region'] }) {
  const { lang } = useStrings()
  const f = useForgeStrings()
  const { data } = useProgress()
  const capital = region === 'first-sentences'
  return (
    <section className="sites">
      <h2>{capital ? f.requests : f.doors}</h2>
      <p className="fine">{capital ? f.requestsLead : f.doorsLead}</p>
      <ul className="items">
        {SITES.filter((x) => x.region === region).map((site) => {
          const done = cleared(data.forge, site)
          return (
            <li key={site.id} className={`item site ${done ? 'have' : ''}`}>
              <SiteIcon site={site} />
              <div className="item-name">
                <h3>{site.title[lang]}</h3>
                <p className="badges">
                  {site.hard && <span className="badge hard">{f.hardDoor}</span>}
                  {done && <span className="badge">{capital ? f.helped : f.opened}</span>}
                </p>
              </div>
              <p className="item-use">{f.givesRecipe}: {rewards(site).map((i) => nameOf(i, lang)).join(', ')}</p>
              {!done && <div className="item-actions"><a className="btn small" href={`#/site/${site.id}`} aria-label={`${capital ? f.help : f.open}: ${site.title[lang]}`}>{capital ? f.help : f.open}</a></div>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

type Step = { at: 'intro' } | { at: 'quiz'; asks: Ask[]; round: number } | { at: 'failed'; asks: Ask[]; right: boolean[] } | { at: 'done' }

/** Mở một cửa hoặc giúp một cư dân. */
export function SitePage({ site }: { site: Site }) {
  const { lang } = useStrings()
  const f = useForgeStrings()
  const { data, addForge } = useProgress()
  const { tool } = useTool()
  const audible = canHear(useSpeechStatus())
  const [step, setStep] = useState<Step>({ at: 'intro' })
  const region = REGIONS.find((r) => r.id === site.region)!
  const card = getItem('card')!
  const cards = stockOf(data.forge, card)
  const exam = { hard: site.hard, scope: learned(data), audible, tool }
  const back = <a className="btn ghost" href={`#/place/${region.id}`}>{region.place[lang]}</a>

  const begin = () => {
    const avoid = step.at === 'failed' || step.at === 'quiz' ? step.asks.map((a) => a.id) : []
    const asks = makeAsks({ ...exam, plan: site.plan, avoid })
    setStep((s) => ({ at: 'quiz', asks, round: s.at === 'quiz' ? s.round + 1 : 0 }))
    playAsk(asks[0])
    window.scrollTo(0, 0)
  }
  const finish = (asks: Ask[], right: boolean[]) => {
    window.scrollTo(0, 0)
    if (right.filter(Boolean).length < site.need) return setStep({ at: 'failed', asks, right })
    const at = new Date().toISOString()
    addForge(rewards(site).filter((i) => !stockOf(data.forge, i).recipe).map((i) => ({ kind: 'recipe', item: i.id, at })))
    setStep({ at: 'done' })
  }
  const draw = (asks: Ask[]) => {
    const kind = site.plan[Math.floor(Math.random() * site.plan.length)]!
    const [other] = makeAsks({ ...exam, plan: [kind], avoid: asks.map((a) => a.id) })
    if (other) addForge([{ kind: 'used', item: card.id, at: new Date().toISOString() }])
    return other
  }

  return (
    <div className="forge-item">
      <div className="page-head">
        <a href={`#/place/${region.id}`}>← {region.place[lang]}</a>
        <p>{site.title[lang]}</p>
      </div>
      {!canTravel(data.forge) ? <Locked /> : (
        <>
          {step.at === 'intro' && (
            <section className="forge-intro">
              <SiteIcon site={site} />
              <h1>{site.title[lang]}</h1>
              <p>{site.story[lang]}</p>
              <div className="panel">
                <p><strong>{f.rule(site.plan.length, site.need)}</strong></p>
                <p>{f.rulesSite}</p>
              </div>
              <button type="button" className="btn wide" onClick={begin}>{f.start}</button>
            </section>
          )}
          {step.at === 'quiz' && (
            <Challenge
              key={step.round} asks={step.asks} need={site.need} onRestart={begin} onDone={(right, asks) => finish(asks, right)}
              card={has(cards) ? { left: cards.left, draw: () => draw(step.asks) } : undefined}
            />
          )}
          {step.at === 'failed' && <Failed asks={step.asks} right={step.right} onRetry={begin} back={back} />}
          {step.at === 'done' && (
            <section className="forge-intro done">
              <div className="won">{rewards(site).map((i) => <figure key={i.id}><ItemIcon item={i} /><figcaption>{nameOf(i, lang)}</figcaption></figure>)}</div>
              <div className="talk"><Octopus mood="happy" /><p className="bubble">{site.thanks[lang]}</p></div>
              <div className="result-actions"><a className="btn" href="#/forge">{f.goForge}</a>{back}</div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
