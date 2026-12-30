import { useCallback, useState, useSyncExternalStore } from 'react'

const subscribe = () => () => {}

// Use the server default on the first render, then reveal the saved value.
// This also works when the browser blocks reads or writes to localStorage.
export function useLocalStorage(key, initialValue, deserialize = JSON.parse) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  function read() {
    if (typeof window === 'undefined') return initialValue
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) return deserialize(raw)
    } catch {}
    return initialValue
  }

  const [stored, setStored] = useState(() => ({ key, value: read() }))
  if (stored.key !== key) setStored({ key, value: read() })

  const setValue = useCallback(
    (value) => {
      const next = typeof value === 'function' ? value(stored.value) : value
      try {
        if (next === undefined) window.localStorage.removeItem(key)
        else window.localStorage.setItem(key, JSON.stringify(next))
      } catch {}
      setStored({ key, value: next })
    },
    [key, stored.value]
  )

  return [hydrated ? stored.value : initialValue, setValue, hydrated]
}
