import { useSyncExternalStore } from 'react'

/** Điều hướng bằng #/... để nút Quay lại của điện thoại hoạt động mà không cần máy chủ. */
const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}

export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean)
}
