import { REGIONS } from '../content/regions'
import { useStrings } from '../i18n/useStrings'
import { canTravel, has, missingLetters, stockOf } from '../forge/bag'
import { lessonHref } from '../forge/Challenge'
import { ItemIcon } from '../forge/ItemIcon'
import { BASICS, ITEMS, lettersIn, TIERS, type Item } from '../forge/items'
import { useForgeStrings } from '../forge/strings'
import { Scene } from '../map/WorldMap'
import { Octopus } from '../pixel/Octopus'
import { useProgress } from '../progress/ProgressContext'

/** Xưởng rèn: kho đồ và danh sách món rèn được. */
export function Forge() {
  const { lang } = useStrings()
  const f = useForgeStrings()
  const { data } = useProgress()
  const made = ITEMS.filter((i) => stockOf(data.forge, i).made).length
  const travel = canTravel(data.forge)
  const ready = ITEMS.filter((i) => {
    const st = stockOf(data.forge, i)
    return st.recipe && !st.made && missingLetters(data, i).length === 0
  })
  const nextBasic = BASICS.find((i) => !stockOf(data.forge, i).made)
  const lacking = nextBasic ? missingLetters(data, nextBasic) : []
  const found = ITEMS.some((i) => i.tier !== 'basic' && stockOf(data.forge, i).recipe)
  const say = nextBasic && ready.length === 0
    ? `${f.first(nameOf(nextBasic, lang))} ${f.need(lacking.map((l) => l.char).join(', '))}`
    : made === ITEMS.length ? f.allDone
      : ready.length > 0 ? f.ready(ready.length)
        : travel && !found ? f.go : f.waiting

  return (
    <div className="forge">
      <div className="page-head"><a href="#/place/alphabet">← {REGIONS[0]!.title[lang]}</a></div>
      <Scene region={0} />
      <section className="place-intro">
        <h1>{f.title}</h1>
        <p>{f.lead}</p>
        <div className="talk small">
          <Octopus mood={ready.length > 0 || made === ITEMS.length ? 'happy' : 'idle'} />
          <p className="bubble">{say}</p>
        </div>
        <div>
          <p className="count">{f.count(made, ITEMS.length)}</p>
          <progress value={made} max={ITEMS.length} aria-label={f.count(made, ITEMS.length)} />
        </div>
      </section>
      {TIERS.map((tier) => (
        <section key={tier} className={`tier ${tier}`}>
          <h2>{f.tiers[tier]}</h2>
          <p className="fine">{f.tierNotes[tier]}</p>
          <ul className="items">
            {ITEMS.filter((i) => i.tier === tier).map((i) => <ItemCard key={i.id} item={i} travel={travel} />)}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** Tên món theo ngôn ngữ giao diện, kèm tên Hàn khi giao diện không phải tiếng Hàn. */
export const nameOf = (item: Item, lang: 'vi' | 'ko' | 'en') => (lang === 'ko' ? item.name.ko : `${item.name[lang]} (${item.word})`)

function ItemCard({ item, travel }: { item: Item; travel: boolean }) {
  const { lang } = useStrings()
  const f = useForgeStrings()
  const { data } = useProgress()
  const st = stockOf(data.forge, item)
  const missing = new Set(missingLetters(data, item).map((l) => l.id))
  const ready = st.recipe && missing.size === 0
  const place = REGIONS.find((r) => r.id === item.from)?.place[lang]
  const to = `#/forge/${item.id}`

  const single = item.tier === 'common' || item.once
  const actions: [string, string, string][] = []
  if (ready) {
    if (!st.made) actions.push([f.forge, to, ''])
    else if (single && !st.forever) actions.push([f.forgeMore, to, 'ghost'])
    if (item.tier === 'common' && st.made && !st.forever) actions.push([f.upgrade, `${to}/upgrade`, ''])
    if (!item.once && item.tier !== 'basic' && st.forever && !st.shiny) actions.push([f.hunt, item.tier === 'common' ? `${to}/upgrade` : to, 'ghost'])
  }

  return (
    <li className={`item ${ready && !st.made ? 'ready' : ''} ${has(st) ? 'have' : ''}`}>
      <ItemIcon item={item} look={!st.recipe ? 'dark' : st.shiny ? 'shiny' : 'plain'} />
      <div className="item-name">
        <h3><span lang="ko">{item.word}</span>{(lang !== 'ko' || item.name.ko !== item.word) && <small>{item.name[lang]}</small>}</h3>
        {st.made && (
          <p className="badges">
            {st.shiny && <span className="badge shiny">{f.shiny}</span>}
            <span className="badge">{st.forever ? f.forever : st.left > 0 ? f.left(st.left) : f.noneLeft}</span>
          </p>
        )}
      </div>
      <p className="item-use">{item.use[lang]}</p>
      <ul className="chips">
        {lettersIn(item).map((l) => (
          <li key={l.id}>
            {missing.has(l.id)
              ? <a className={`chip need ${l.kind}`} href={lessonHref(l)} aria-label={`${l.char}, ${f.letterMissing}`} lang="ko">{l.char}</a>
              : <span className={`chip ${l.kind}`} role="img" aria-label={`${l.char}, ${f.letterKnown}`} lang="ko">{l.char}</span>}
          </li>
        ))}
      </ul>
      {!st.recipe && place && (travel ? <a className="item-where" href={`#/place/${item.from}`}>{f.recipeAt(place)}</a> : <p className="item-where">{f.recipeLater(place)}</p>)}
      {actions.length > 0 && (
        <div className="item-actions">
          {actions.map(([label, href, look]) => <a key={label} className={`btn small ${look}`} href={href} aria-label={`${label}: ${nameOf(item, lang)}`}>{label}</a>)}
        </div>
      )}
    </li>
  )
}
