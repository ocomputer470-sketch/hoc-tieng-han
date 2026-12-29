import { useProgress } from '../progress/ProgressContext'
import { STRINGS } from './strings'

export function useStrings() {
  const { lang } = useProgress().data
  return { lang, s: STRINGS[lang] }
}
