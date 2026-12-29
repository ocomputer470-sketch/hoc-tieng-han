import { useRef } from 'react'
import { useStrings } from '../i18n/useStrings'
import { Octopus } from '../pixel/Octopus'
import { PALETTE } from '../pixel/icons'
import { Pixel } from '../pixel/Pixel'
import { useProgress } from '../progress/ProgressContext'
import { MOTIFS } from './motifs'
import { THEMES } from './themes'

/** Nút mở bảng chọn chủ đề. Dùng hộp thoại để không làm mất bài trắc nghiệm đang làm dở. */
export function ThemePicker() {
  const { s } = useStrings()
  const { data, setTheme } = useProgress()
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  return (
    <>
      <button type="button" className="theme-button" aria-label={s.theme} title={s.theme} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Pixel rows={PALETTE} />
      </button>
      {/* Chặn phím 1–4 lọt ra ngoài thành câu trả lời trắc nghiệm. Bấm ra ngoài khung thì đóng. */}
      <dialog ref={dialog} className="themes" aria-labelledby="themes-title" onKeyDown={(e) => e.stopPropagation()} onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="themes-body">
          <h2 id="themes-title">{s.theme}</h2>
          <div className="theme-list" role="radiogroup" aria-labelledby="themes-title">
            {THEMES.map((id) => (
              <label key={id} data-theme={id}>
                <input type="radio" name="theme" checked={id === data.theme} onChange={() => setTheme(id)} />
                <span className="theme-card">
                  <Octopus theme={id} mood={id === data.theme ? 'happy' : 'idle'} />
                  <span className="theme-name"><Pixel rows={MOTIFS[id][0]!} /> {s.themes[id]}</span>
                </span>
              </label>
            ))}
          </div>
          <button type="button" className="btn" onClick={close}>{s.done}</button>
        </div>
      </dialog>
    </>
  )
}
