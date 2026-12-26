import { useSyncExternalStore } from 'react'
import { lerRota } from '../lib/rota.js'

const ouvir = (f) => {
  addEventListener('hashchange', f)
  return () => removeEventListener('hashchange', f)
}

export function useRota() {
  useSyncExternalStore(ouvir, () => location.hash)
  return lerRota()
}
