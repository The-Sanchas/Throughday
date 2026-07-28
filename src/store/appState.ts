import { useCallback, useEffect, useRef, useState } from 'react'
import type { PersistState } from '../../electron/preload'

/**
 * Персистентное состояние ТЕКУЩЕГО файла (прогресс, заметки, дата старта).
 * Сохраняется в main-процесс по пути файла. При смене файла — сбрасывается
 * на состояние нового файла (без «эха» обратной записи).
 */
export function useAppState(path: string | null, initial: PersistState) {
  const [done, setDone] = useState<Set<string>>(() => new Set(initial.done))
  const [notes, setNotes] = useState<Record<string, string>>(() => initial.notes)
  const [startDate, setStartDate] = useState<string | null>(initial.startDate)
  const skipSave = useRef(true)

  // Загрузка состояния при смене файла (по пути).
  useEffect(() => {
    setDone(new Set(initial.done))
    setNotes(initial.notes)
    setStartDate(initial.startDate)
    skipSave.current = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path])

  // Сохранение при изменениях (кроме момента загрузки нового файла).
  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false
      return
    }
    if (path) window.api.saveState(path, { done: [...done], notes, startDate })
  }, [done, notes, startDate, path])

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
