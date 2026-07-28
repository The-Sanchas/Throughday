import { useEffect, useRef, useState } from 'react'
import type { NotchPayload } from '../../electron/preload'
import type { ItemType } from '../core/model'
import { TYPE_META } from '../core/model'

function meta(type: string) {
  return TYPE_META[type as ItemType] ?? TYPE_META.buffer
}

export default function NotchApp() {
  const [data, setData] = useState<NotchPayload | null>(null)
  const [expanded, setExpanded] = useState(false)
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => window.api.onNotchData(setData), [])

  function open() {
    if (leaveTimer.current) clearTimeout(leaveTimer.current)
    if (!expanded) {
      setExpanded(true)
      window.api.notchSetExpanded(true)
    }
  }
  function close() {
    // небольшая задержка, чтобы не схлопывалось при переходе курсора
    leaveTimer.current = setTimeout(() => {
      setExpanded(false)
      window.api.notchSetExpanded(false)
    }, 120)
  }

  const cur = data?.current ?? null
  const pct = data?.pct ?? 0

  return (
    <div className={`notch ${expanded ? 'open' : ''}`} onMouseEnter={open} onMouseLeave={close}>
      {/* Свёрнутая полоса, «висящая» под вырезом */}
      <div className="notch-bar">
        <span className="notch-dot" style={{ ['--pct' as string]: `${pct}%` }} />
        <span className="notch-day">{cur ? cur.id : '—'}</span>
        <span className="notch-pct">{pct}%</span>
      </div>

      {/* Раскрытая панель — широкая, две колонки */}
      {expanded && (
        <div className="notch-panel">
          <div className="np-main">
            {cur ? (
              <>
                <div className="np-head">
                  <span className="np-id">{cur.id}</span>
                  <span className={`type-badge ${meta(cur.type).className}`}>
                    {meta(cur.type).short}
                  </span>
                  <span className="np-label">сейчас</span>
                </div>
                <div className="np-topic">{cur.topic}</div>
                <button
                  className={`np-done ${cur.isDone ? 'on' : ''}`}
                  onClick={() => window.api.notchToggleDone(cur.id)}
                >
                  {cur.isDone ? '✓ Выполнено' : 'Отметить выполненным'}
                </button>
              </>
            ) : (
              <div className="np-empty">Все дни выполнены 🎉</div>
            )}
          </div>

          <div className="np-side">
            <div className="np-progress">
              <div className="np-progress-top">
                <span className="np-progress-pct">{pct}%</span>
                <span className="np-progress-text">
                  {data?.doneCount ?? 0} / {data?.totalCount ?? 0}
                </span>
              </div>
              <div className="np-bar">
                <div className="np-bar-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>

            {data && data.next.length > 0 && (
              <div className="np-next">
                <div className="np-next-label">Дальше</div>
                {data.next.map((d) => (
                  <div key={d.id} className="np-next-row">
                    <span className={`np-next-dot ${meta(d.type).className}`} />
                    <span className="np-next-id">{d.id}</span>
                    <span className="np-next-topic">{d.topic}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
