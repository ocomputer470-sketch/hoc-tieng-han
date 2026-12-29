import { useStrings } from '../i18n/useStrings'
import { canHear, speak, useSpeechStatus } from '../speech/speech'

export function ListenButton({ text, label, big }: { text: string; label?: string; big?: boolean }) {
  const { s } = useStrings()
  const status = useSpeechStatus()
  return (
    <button
      type="button"
      className={big ? 'listen big' : 'listen'}
      disabled={!canHear(status)}
      aria-label={label ? undefined : s.listenTo(text)}
      onClick={() => speak(text)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
        <path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.6 7.6 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {label && <span>{label}</span>}
    </button>
  )
}
