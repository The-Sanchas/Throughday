import type { PlanItem } from '../core/model'
import { TYPE_META } from '../core/model'

interface Props {
  item: PlanItem
  isDone: boolean
  isSelected: boolean
  isCurrent: boolean
  dateLabel: string | null
  isToday: boolean
  onToggle: () => void
  onSelect: () => void
}

export default function ItemCard({
  item,
  isDone,
  isSelected,
  isCurrent,
  dateLabel,
  isToday,
  onToggle,
  onSelect,
}: Props) {
  const meta = TYPE_META[item.type]
  return (
    <div
      id={isCurrent ? 'current-day' : undefined}
      className={`day-card ${meta.className} ${isDone ? 'done' : ''} ${
        isSelected ? 'selected' : ''
      } ${isCurrent ? 'current' : ''}`}
      onClick={onSelect}
    >
      {item.trackable ? (
        <label className="checkbox" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={isDone} onChange={onToggle} />
          <span className="checkmark" />
        </label>
      ) : (
        <span className="checkbox-spacer" />
      )}
      <div className="day-card-body">
        <div className="day-card-head">
          {item.label && <span className="day-id">{item.label}</span>}
          <span className={`type-badge ${meta.className}`}>{meta.short}</span>
          {isCurrent && <span className="current-tag">сейчас</span>}
          {dateLabel && <span className={`date-chip ${isToday ? 'today' : ''}`}>{dateLabel}</span>}
        </div>
        <div className="day-topic">{item.title}</div>
        {item.sources.length > 0 && (
          <div className="day-sources-hint">
            {item.sources.length} источник{plural(item.sources.length)}
          </div>
        )}
      </div>
    </div>
  )
}

function plural(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return ''
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'а'
  return 'ов'
}
