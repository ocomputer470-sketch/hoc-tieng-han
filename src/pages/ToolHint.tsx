import { useEffect, useState } from 'react'
import { useStrings } from '../i18n/useStrings'
import type { Tool } from '../progress/store'
import { keyByCode } from '../typing/keyboard'

/** Đang ở trang gõ mà chạm màn hình hay dùng bút (hoặc ngược lại) thì gợi ý đổi. Chỉ gợi ý, không tự đổi. */
export function ToolHint({ tool, onSwitch }: { tool: Tool; onSwitch(tool: Tool): void }) {
  const { s } = useStrings()
  const [why, setWhy] = useState<'touch' | 'pen' | 'keys' | null>(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (dismissed) return
    const onPointer = (e: PointerEvent) => {
      if (tool !== 'type') return
      if (e.pointerType === 'pen') setWhy('pen')
      else if (e.pointerType === 'touch' && e.type === 'pointerdown') setWhy('touch')
    }
    const onKey = (e: KeyboardEvent) => {
      if (tool === 'hand' && !e.ctrlKey && !e.metaKey && !e.altKey && keyByCode(e.code)) setWhy('keys')
    }
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('pointermove', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [tool, dismissed])

  if (!why || dismissed) return null
  const other: Tool = tool === 'type' ? 'hand' : 'type'
  return (
    <div className="tool-hint" role="status">
      <p>{s.toolHint[why]}</p>
      <button type="button" className="btn small" onClick={() => onSwitch(other)}>{s.tools[other]}</button>
      <button type="button" className="btn small ghost" onClick={() => setDismissed(true)}>{s.notNow}</button>
    </div>
  )
}
