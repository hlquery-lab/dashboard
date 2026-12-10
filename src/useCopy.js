import { useI18n } from 'vue-i18n'
import spanishCopy from './data/ui.es.json'

export function useCopy() {
  const { locale } = useI18n({ useScope: 'global' })
  return (text) => locale.value === 'es' && Object.hasOwn(spanishCopy, text)
    ? spanishCopy[text]
    : text
}
