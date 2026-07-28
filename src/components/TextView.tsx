import { useEffect, useRef, useState } from 'react'
import RawView from './RawView'

interface Props {
  content: string
  onSave: (content: string) => void
}

export default function TextView({ content, onSave }: Props) {
  const [mode, setMode] = useState<'read' | 'edit'>('read')
  const [buffer, setBuffer] = useState(content)
  const [saved, setSaved] = useState(true)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const bufferRef = useRef(buffer)
  bufferRef.current = buffer

  // Подхватываем ТОЛЬКО реальные внешние изменения (другой файл / write-back чекбокса).
  // «Эхо» собственного автосейва (content === buffer) игнорируем — иначе сброс
  // нативной истории отмены textarea и Cmd+Z перестаёт откатывать шаги.
  useEffect(() => {
    if (content !== bufferRef.current) {
      setBuffer(content)
      setSaved(true)
    }
  }, [content])

  function edit(next: string) {
    setBuffer(next)
    setSaved(false)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      onSave(next)
      setSaved(true)
    }, 700)
  }

  function flush() {
    if (timer.current) clearTimeout(timer.current)
    if (!saved) {
      onSave(buffer)
      setSaved(true)
    }
  }

  return (
    <div className="text-view">
      <div className="text-view-bar">
        <div className="segmented">
          <button className={mode === 'read' ? 'active' : ''} onClick={() => { flush(); setMode('read') }}>
            Читать
          </button>
          <button className={mode === 'edit' ? 'active' : ''} onClick={() => setMode('edit')}>
            Править
          </button>
        </div>
        {mode === 'edit' && (
          <span className="save-status">{saved ? '✓ сохранено' : 'сохранение…'}</span>
        )}
      </div>

      {mode === 'read' ? (
        <RawView markdown={content} />
      ) : (
        <textarea
          className="text-editor"
          value={buffer}
          onChange={(e) => edit(e.target.value)}
          onBlur={flush}
          spellCheck={false}
          placeholder="# Заголовок…"
        />
      )}
    </div>
  )
}
