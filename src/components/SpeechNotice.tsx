import { useStrings } from '../i18n/useStrings'
import { useSpeechStatus } from '../speech/speech'

export function SpeechNotice() {
  const { s } = useStrings()
  const status = useSpeechStatus()
  if (status === 'unsupported') return <p className="notice" role="status">{s.noSpeech}</p>
  if (status !== 'missing') return null
  return (
    <div className="notice" role="status">
      <p>{s.noVoice}</p>
      <details>
        <summary>{s.noVoiceHow}</summary>
        <ul>{s.noVoiceSteps.map((step) => <li key={step}>{step}</li>)}</ul>
      </details>
    </div>
  )
}
