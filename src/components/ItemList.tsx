import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { NormalizedPlan, PlanItem, PlanSection } from '../core/model'
import ItemCard from './ItemCard'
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

export default function ItemList({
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
  const today = new Date()

  const dateFor = (i: PlanItem): Date | null =>
    startDate && i.dayNumbers.length ? dateForDayNumber(startDate, i.dayNumbers[0]) : null

  const card = (i: PlanItem) => {
    const dt = dateFor(i)
    return (
      <ItemCard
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
  }

  const renderSection = (s: PlanSection, top: boolean) => {
    const visItems = s.items.filter((i) => visibleIds.has(i.id))
    const childrenRendered = s.children.map((c) => renderSection(c, false)).filter(Boolean)
    const hasBody = s.body && s.items.length === 0 && s.children.length === 0
    if (visItems.length === 0 && childrenRendered.length === 0 && !hasBody) return null

    const Heading = top ? 'h2' : 'h3'
    return (
      <section key={s.id} className={top ? 'list-section' : 'list-subsection'}>
        <Heading className={top ? 'cal-module-title' : 'cal-week-title'}>
          {top && s.badge && <span className="module-badge">{s.badge}</span>}
          {s.title}
        </Heading>
        {hasBody ? (
          <div className="markdown module-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{s.body!}</ReactMarkdown>
          </div>
        ) : (
          <>
            {visItems.length > 0 && <div className="day-list">{visItems.map(card)}</div>}
            {childrenRendered}
          </>
        )}
      </section>
    )
  }

  const sections = roots.map((s) => renderSection(s, true)).filter(Boolean)

  return (
    <div className="calendar">
      {!activeSection && plan.intro && (
        <details className="intro-card">
          <summary>О плане · описание</summary>
          <div className="markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{plan.intro}</ReactMarkdown>
          </div>
        </details>
      )}
      {sections.length ? sections : <div className="nothing">Ничего не найдено.</div>}
    </div>
  )
}
