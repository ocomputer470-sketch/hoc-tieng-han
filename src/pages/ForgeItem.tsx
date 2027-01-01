import { useMemo, useState } from 'react'
import { ListenButton } from '../components/ListenButton'
import { makeAsks, QUIZ, type Ask } from '../forge/asks'
import { learned, missingLetters, stockOf } from '../forge/bag'
import { Challenge, Failed, lessonHref, playAsk } from '../forge/Challenge'
import { ItemIcon } from '../forge/ItemIcon'
import { lettersIn, type Item } from '../forge/items'
import { recentAsks, rememberAsks } from '../forge/recent'
import { useForgeStrings } from '../forge/strings'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'
import type { ForgeEvent } from '../progress/store'
import { shuffle } from '../quiz/quiz'
import { canHear, useSpeechStatus } from '../speech/speech'
import { compose, toJamo } from '../typing/keyboard'
import { nameOf } from './Forge'
import { useTool } from './useTool'

type Step =
  | { at: 'intro' }
  | { at: 'quiz'; asks: Ask[]; round: number }
  | { at: 'failed'; asks: Ask[]; right: boolean[] }
  | { at: 'spell' | 'done'; shiny: boolean }
  /** Làm lại để lấy bản lấp lánh nhưng chưa đúng hết */
  | { at: 'same'; right: number; total: number }

/** Rèn một món: làm quiz, rồi ghép tên món. upgrade: làm quiz khó để đồ thường dùng được mãi. */
export function ForgeItem({ item, upgrade }: { item: Item; upgrade: boolean }) {
  const { lang } = useStrings()
  const f = useForgeStrings()
  const { data, addForge } = useProgress()
  const { tool } = useTool()
  const audible = canHear(useSpeechStatus())
  const [step, setStep] = useState<Step>({ at: 'intro' })

  const stock = stockOf(data.forge, item)
  const missing = missingLetters(data, item)
  const rare = upgrade || item.tier === 'rare'
  const { plan, need, hard } = QUIZ[rare ? 'rare' : item.tier]
  const canShine = rare && !item.once
  const again = canShine && stock.forever
  const name = nameOf(item, lang)
  const back = <a className="btn ghost" href="#/forge">{f.goForge}</a>
  const allowed = stock.recipe && missing.length === 0 && (!upgrade || stock.made)

  const begin = () => {
    const quiz = `${item.id}${upgrade ? '+' : ''}`
    const asks = makeAsks({ plan, hard, scope: learned(data), focus: lettersIn(item), audible, tool, avoid: recentAsks(quiz) })
    rememberAsks(quiz, asks.map((a) => a.id))
    setStep((s) => ({ at: 'quiz', asks, round: s.at === 'quiz' ? s.round + 1 : 0 }))
    playAsk(asks[0])
    window.scrollTo(0, 0)
  }

  const finish = (asks: Ask[], right: boolean[]) => {
    window.scrollTo(0, 0)
    const n = right.filter(Boolean).length
    const shiny = canShine && !stock.shiny && n === asks.length
    if (again && !shiny) return setStep({ at: 'same', right: n, total: asks.length })
    if (n < need) return setStep({ at: 'failed', asks, right })
    // Ghi ngay khi đạt quiz, để lỡ đóng trang lúc ghép tên cũng không mất món.
    const at = new Date().toISOString()
    const kinds: ForgeEvent['kind'][] = [...(again ? [] : [upgrade ? ('fine' as const) : ('made' as const)]), ...(shiny ? ['shiny' as const] : [])]
    addForge(kinds.map((kind) => ({ kind, item: item.id, at })))
    setStep({ at: again ? 'done' : 'spell', shiny })
  }

  return (
    <div className="forge-item">
      <div className="page-head">
        <a href="#/forge">← {f.toForge}</a>
        <p>{name}</p>
      </div>
      {step.at === 'intro' && (
        <section className="forge-intro">
          <ItemIcon item={item} look={!stock.recipe ? 'dark' : stock.shiny ? 'shiny' : 'plain'} />
          <h1>{upgrade && !again ? `${f.upgrade}: ${name}` : name}</h1>
          <p>{item.use[lang]}</p>
          {allowed ? (
            <>
              <div className="panel">
                <p><strong>{f.rule(plan.length, again ? plan.length : need)}</strong></p>
                {again ? <p>{f.rulesShiny} {f.rulesKeep}</p> : <p>{f.rulesForge}</p>}
                {upgrade && !again && <p>{f.rulesUpgrade}</p>}
                {canShine && !again && <p>{f.rulesShiny}</p>}
              </div>
              <button type="button" className="btn wide" onClick={begin}>{f.start}</button>
            </>
          ) : (
            <>
              {missing.length > 0 && <p>{f.need(missing.map((l) => l.char).join(', '))}</p>}
              <ul className="chips">{missing.map((l) => <li key={l.id}><a className={`chip need ${l.kind}`} href={lessonHref(l)} lang="ko">{l.char}</a></li>)}</ul>
              {back}
            </>
          )}
        </section>
      )}
      {step.at === 'quiz' && <Challenge key={step.round} asks={step.asks} need={again ? step.asks.length : need} onDone={(right, asks) => finish(asks, right)} onRestart={begin} />}
      {step.at === 'failed' && <Failed asks={step.asks} right={step.right} onRetry={begin} back={back} />}
      {step.at === 'same' && (
        <div className="result">
          <div className="talk"><Octopus /><p className="bubble">{f.stillHave(step.right, step.total)}</p></div>
          <div className="result-actions"><button type="button" className="btn" onClick={begin}>{f.tryAgain}</button>{back}</div>
        </div>
      )}
      {step.at === 'spell' && <Spell item={item} onDone={() => setStep({ at: 'done', shiny: step.shiny })} />}
      {step.at === 'done' && (
        <section className="forge-intro done" aria-live="polite">
          <ItemIcon item={item} look={step.shiny ? 'shiny' : 'plain'} />
          <p className="forged-word with-listen"><span lang="ko">{item.word}</span><ListenButton text={item.word} /></p>
          <div className="talk">
            <Octopus mood="happy" />
            <div className="bubble">
              <p><strong>{upgrade ? f.upgraded(name) : f.made(name)}</strong></p>
              <p>{step.shiny ? f.gotShiny : item.use[lang]}</p>
            </div>
          </div>
          <a className="btn" href="#/forge">{f.goForge}</a>
        </section>
      )}
    </div>
  )
}

/** Xếp các chữ thành tên món. Không tính điểm, bấm nhầm thì chọn lại. */
function Spell({ item, onDone }: { item: Item; onDone(): void }) {
  const { lang, s } = useStrings()
  const f = useForgeStrings()
  const target = toJamo(item.word)
  const tiles = useMemo(() => shuffle(target.map((jamo, i) => ({ jamo, i }))), [item])
  const [placed, setPlaced] = useState<number[]>([])
  const [wrong, setWrong] = useState<number | null>(null)

  const tap = (tile: (typeof tiles)[number]) => {
    if (tile.jamo !== target[placed.length]) return setWrong(tile.i)
    setWrong(null)
    setPlaced([...placed, tile.i])
    if (placed.length + 1 === target.length) setTimeout(onDone, 500)
  }

  return (
    <section className="forge-intro spell">
      <h1>{f.assemble}</h1>
      <p>{f.assembleLead(item.name[lang])}</p>
      <ListenButton text={item.word} label={s.listen} />
      <p className="type-line" lang="ko" aria-label={s.typedSoFar} aria-live="polite">{compose(target.slice(0, placed.length))}</p>
      <div className="spell-tiles">
        {tiles.map((t) => (
          <button key={t.i} type="button" lang="ko" className={`option listen ${wrong === t.i ? 'wrong' : ''}`} disabled={placed.includes(t.i)} onClick={() => tap(t)}>{t.jamo}</button>
        ))}
      </div>
      <p className="spell-note" role="status">{wrong !== null && f.assembleWrong}</p>
    </section>
  )
}
