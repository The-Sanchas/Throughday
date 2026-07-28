import { useCallback, useEffect, useRef, useState } from 'react'
import type { PersistState } from '../../electron/preload'

/**
 * Всё персистентное состояние: выполненные дни, заметки, дата старта.
 * Пишется в main-процесс (progress.json) при любом изменении.
 */
export function useAppState(initial: PersistState) {
  const [done, setDone] = useState<Set<string>>(() => new Set(initial.done))
  const [notes, setNotes] = useState<Record<string, string>>(() => initial.notes)
  const [startDate, setStartDate] = useState<string | null>(initial.startDate)
  const firstRender = useRef(true)

  // Подхватить начальное значение, когда оно придёт асинхронно из main.
  useEffect(() => {
    setDone(new Set(initial.done))
    setNotes(initial.notes)
    setStartDate(initial.startDate)
  }, [initial])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.api.saveState({ done: [...done], notes, startDate })
  }, [done, notes, startDate])

  const toggleDone = useCallback((id: string) => {
    setDone((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const setNote = useCallback((id: string, text: string) => {
    setNotes((prev) => {
      const next = { ...prev }
      if (text.trim()) next[id] = text
      else delete next[id]
      return next
    })
  }, [])

  return { done, toggleDone, notes, setNote, startDate, setStartDate }
}
