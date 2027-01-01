import { useEffect } from 'react'
import { SpeechNotice } from './components/SpeechNotice'
import { LESSONS } from './content/lessons'
import { REGIONS } from './content/regions'
import type { Lang } from './content/types'
import { useStrings } from './i18n/useStrings'
import { getItem } from './forge/items'
import { getSite } from './forge/sites'
import { Forge } from './pages/Forge'
import { ForgeItem } from './pages/ForgeItem'
import { Home } from './pages/Home'
import { Learn } from './pages/Learn'
import { Place } from './pages/Place'
import { Quiz } from './pages/Quiz'
import { SitePage } from './pages/Sites'
import { Write } from './pages/Write'
import { Octopus } from './pixel/Octopus'
import { useProgress } from './progress/ProgressContext'
import { useRoute } from './router'
import { Account } from './sync/Account'
import { useAccount } from './sync/account'
import { Backdrop } from './theme/Backdrop'
import { ThemePicker } from './theme/ThemePicker'

const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'vi', label: 'VI', name: 'Tiếng Việt' },
  { id: 'ko', label: '한', name: '한국어' },
  { id: 'en', label: 'EN', name: 'English' },
]

export function App() {
  const { lang, s } = useStrings()
  const { data: { theme }, setLang, saveFailed } = useProgress()
  const { user, sync } = useAccount()
  const route = useRoute()
  const [page, param, extra] = route
  const path = route.join('/')

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = s.appName
  }, [lang, s])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const ground = getComputedStyle(document.documentElement).getPropertyValue('--ground')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ground)
  }, [theme])

  // Phải có { }: Chrome mới trả về Promise từ scrollTo, React sẽ tưởng đó là hàm dọn dẹp.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [path])

  const lesson = LESSONS.find((l) => l.id === param)
  const region = REGIONS.find((r) => r.id === param)
  const item = getItem(param)
  const site = getSite(param)

  return (
    <div className="app">
      <Backdrop theme={theme} />
      <header className="topbar">
        <a className="brand" href="#/">
          <Octopus className="brand-mark" />
          <span>{s.appName}</span>
        </a>
        <Account />
        <ThemePicker />
        <div className="langs" role="group" aria-label={s.language}>
          {LANGS.map((l) => (
            <button key={l.id} type="button" lang={l.id} aria-label={l.name} title={l.name} aria-pressed={l.id === lang} onClick={() => setLang(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
      </header>
      <SpeechNotice />
      {saveFailed && <p className="notice" role="status">{s.saveFailed}</p>}
      {user && sync === 'failed' && <p className="notice" role="status">{s.syncStatus.failed}</p>}
      <main>
        {page === 'learn' && lesson ? (
          <Learn key={lesson.id} lesson={lesson} />
        ) : page === 'write' && lesson ? (
          <Write key={lesson.id} lesson={lesson} />
        ) : page === 'place' && region ? (
          <Place region={region} />
        ) : page === 'forge' ? (
          item ? <ForgeItem key={path} item={item} upgrade={extra === 'upgrade' && item.tier === 'common'} /> : <Forge />
        ) : page === 'site' && site ? (
          <SitePage key={site.id} site={site} />
        ) : page === 'quiz' ? (
          <Quiz key={param ?? 'all'} initialScope={param} />
        ) : (
          <Home />
        )}
      </main>
    </div>
  )
}
