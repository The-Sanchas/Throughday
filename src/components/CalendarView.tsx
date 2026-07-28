import { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { NormalizedPlan, PlanItem, PlanSection } from '../core/model'
import { TYPE_META } from '../core/model'
import { dateForDayNumber, formatShort, isSameDay } from '../lib/schedule'

interface Props {
  plan: NormalizedPlan
  activeSection: PlanSection | null
  visibleIds: Set<string>
  done: Set<string>
  onToggle: (id: string) => void
  onSelect: (i: PlanItem) => void
  selectedId: string | null
  currentItemId: string | null
  startDate: string | null
}

function DayCell({
  item,
  isDone,
  isSelected,
  isCurrent,
  dateLabel,
  isToday,
  onToggle,
  onSelect,
}: {
  item: PlanItem
  isDone: boolean
  isSelected: boolean
  isCurrent: boolean
  dateLabel: string | null
  isToday: boolean
  onToggle: () => void
  onSelect: () => void
}) {
  const meta = TYPE_META[item.type]
  const label =
    item.dayNumbers.length > 1
      ? `${item.dayNumbers[0]}–${item.dayNumbers[item.dayNumbers.length - 1]}`
      : item.label?.replace('Д', '') ?? String(item.dayNumbers[0] ?? '')
  return (
    <div
      id={isCurrent ? 'current-day' : undefined}
      className={`cell ${meta.className} ${isDone ? 'done' : ''} ${isSelected ? 'selected' : ''} ${
        isCurrent ? 'current' : ''
      }`}
      onClick={onSelect}
      title={item.title}
    >
      <button
        className="cell-check"
        onClick={(e) => {
          e.stopPropagation()
          onToggle()
        }}
        title={isDone ? 'Снять отметку' : 'Отметить выполненным'}
      >
        {isDone ? '✓' : ''}
      </button>
      {isCurrent && <span className="cell-current-tag">сейчас</span>}
      <div className="cell-day">{label}</div>
      <div className="cell-bottom">
        <span className="cell-type">{meta.short}</span>
        {dateLabel && <span className={`cell-date ${isToday ? 'today' : ''}`}>{dateLabel}</span>}
      </div>
    </div>
  )
}

export default function CalendarView({
  plan,
  activeSection,
  visibleIds,
  done,
  onToggle,
  onSelect,
  selectedId,
  currentItemId,
  startDate,
}: Props) {
  const roots = activeSection ? [activeSection] : plan.sections
  const today = useMemo(() => new Date(), [])

  const dateFor = (i: PlanItem): Date | null =>
    startDate && i.dayNumbers.length ? dateForDayNumber(startDate, i.dayNumbers[0]) : null

  const grid = (label: string | null, list: PlanItem[], key: string) => {
    const vis = list.filter((i) => visibleIds.has(i.id))
    if (!vis.length) return null
    return (
      <div key={key} className="cal-week">
        {label && <h3 className="cal-week-title">{label}</h3>}
        <div className="cal-grid">
          {vis.map((i) => {
            const dt = dateFor(i)
            return (
              <DayCell
                key={i.id}
                item={i}
                isDone={done.has(i.id)}
                isSelected={selectedId === i.id}
                isCurrent={currentItemId === i.id}
                dateLabel={dt ? formatShort(dt) : null}
                isToday={dt ? isSameDay(dt, today) : false}
                onToggle={() => onToggle(i.id)}
                onSelect={() => onSelect(i)}
              />
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="calendar">
      {!activeSection && plan.intro && (
        <details className="intro-card">
          <summary>О плане · правила пользования</summary>
          <div className="markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{plan.intro}</ReactMarkdown>
          </div>
        </details>
      )}

      {roots.map((m) => {
        const groups = [
          grid(null, m.items, `${m.id}-own`),
          ...m.children.map((c) => grid(c.title, c.items, c.id)),
        ].filter(Boolean)
        const showBody = groups.length === 0 && m.body
        if (groups.length === 0 && !showBody) return null
        return (
          <section key={m.id} className="cal-module">
            <h2 className="cal-module-title">
              {m.badge && <span className="module-badge">{m.badge}</span>}
              {m.title}
            </h2>
            {showBody ? (
              <div className="markdown module-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.body!}</ReactMarkdown>
              </div>
            ) : (
              groups
            )}
          </section>
        )
      })}
    </div>
  )
}
