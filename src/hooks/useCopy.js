import { useEffect, useRef, useState } from 'react'

export function useCopy() {
  const [result, setResult] = useState('')
  const timer = useRef()

  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      setResult('Copied')
    } catch {
      setResult('Copy failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setResult(''), 2000)
  }

  return [result, copy]
}
