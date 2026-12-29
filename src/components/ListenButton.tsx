import { useStrings } from '../i18n/useStrings'
import { SPEAKER } from '../pixel/icons'
import { Pixel } from '../pixel/Pixel'
import { recordingOf } from '../speech/recordings'
import { canHear, speak, useSpeechStatus } from '../speech/speech'

export function ListenButton({ text, label, big }: { text: string; label?: string; big?: boolean }) {
  const { s } = useStrings()
  const status = useSpeechStatus()
  return (
    <button
      type="button"
      className={big ? 'listen big' : 'listen'}
      disabled={!recordingOf(text) && !canHear(status)}
      aria-label={label ? undefined : s.listenTo(text)}
      onClick={() => speak(text)}
    >
      <Pixel rows={SPEAKER} />
      {label && <span>{label}</span>}
    </button>
  )
}
