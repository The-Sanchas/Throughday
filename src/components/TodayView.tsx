import { useEffect, useState } from 'react'
import type { NormalizedPlan, PlanItem } from '../core/model'
import { TYPE_META, siblingsOf } from '../core/model'
import { dateForDayNumber, formatFull } from '../lib/schedule'

interface Props {
  plan: NormalizedPlan
  trackables: PlanItem[]
  currentItemId: string | null
  done: Set<string>
  onToggle: (id: string) => void
  notes: Record<string, string>
  onNote: (id: string, text: string) => void
  startDate: string | null
}

export default function TodayView({
  plan,
  trackables,
  currentItemId,
  done,
  onToggle,
  notes,
  onNote,
  startDate,
}: Props) {
  const currentIdx = Math.max(
    0,
    trackables.findIndex((i) => i.id === currentItemId),
  )
  const [idx, setIdx] = useState(currentIdx)

  // Следуем за текущим днём (напр. после отметки «выполнено»).
  useEffect(() => setIdx(currentIdx), [currentItemId, currentIdx])

  if (trackables.length === 0) {
    return <div className="nothing">В этом файле нет отмечаемых пунктов.</div>
  }

  const item = trackables[Math.min(idx, trackables.length - 1)]
  const isDone = done.has(item.id)
  const meta = TYPE_META[item.type]
  const date =
    startDate && item.dayNumbers.length ? formatFull(dateForDayNumber(startDate, item.dayNumbers[0])) : null

  const siblings = siblingsOf(plan, item.id)

  return (
    <div className="today">
      <div className="today-col">
        <div className="today-head">
          {item.label && <span className="today-id">{item.label}</span>}
          <span className={`type-badge ${meta.className}`}>{meta.label}</span>
          <span style={{ flex: 1 }} />
          <span className="today-meta">
            {date ? `${date} · ` : ''}
            {idx + 1} из {trackables.length}
          </span>
        </div>

        <div className="today-title">{item.title}</div>

        <div className="today-actions">
          <button className={`today-done ${isDone ? 'on' : ''}`} onClick={() => onToggle(item.id)}>
            {isDone ? '✓ Выполнено' : 'Отметить выполненным'}
          </button>
          <button className="today-nav" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} title="Предыдущий">
            ←
          </button>
          <button
            className="today-nav"
            onClick={() => setIdx((i) => Math.min(trackables.length - 1, i + 1))}
            disabled={idx >= trackables.length - 1}
            title="Следующий"
          >
            →
          </button>
        </div>
      </div>

      <div className="today-divider" />

      <div className="today-grid2">
        <div className="today-block">
          <div className="label">Источники</div>
          {item.sources.length ? (
            item.sources.map((s, i) => (
              <div key={i} className="today-source">
                {s}
              </div>
            ))
          ) : (
            <div className="today-source" style={{ color: 'var(--text-faint)' }}>
              —
            </div>
          )}
        </div>
        <div className="today-block">
          <div className="label">Исходная строка</div>
          <div className="today-source" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            {item.raw}
          </div>
        </div>
      </div>

      <div className="today-block" style={{ width: 720, maxWidth: '100%' }}>
        <div className="label">Заметка дня</div>
        <textarea
          className="today-note"
          placeholder="Что понял, что осталось, ссылки…"
          value={notes[item.id] ?? ''}
          onChange={(e) => onNote(item.id, e.target.value)}
        />
      </div>

      {siblings.length > 1 && (
        <div className="today-strip">
          <div className="label">Рядом</div>
          <div className="strip-cells">
            {siblings.slice(0, 7).map((s) => {
              const sDone = done.has(s.id)
              const sCur = s.id === item.id
              const m = TYPE_META[s.type]
              return (
                <button
                  key={s.id}
                  className={`strip-cell ${sDone ? 'done' : ''} ${sCur ? 'current' : ''}`}
                  onClick={() => setIdx(trackables.findIndex((t) => t.id === s.id))}
                >
                  <span className="sc-id">{s.label ?? '•'}</span>
                  <span className="sc-sub">
                    {sDone ? '✓ ' : sCur ? 'сейчас' : ''}
                    {!sCur && m.short}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
