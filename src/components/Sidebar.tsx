import { sectionItems } from '../core/model'
import type { NormalizedPlan, PlanSection } from '../core/model'
import type { ViewMode } from '../App'

interface Props {
  plan: NormalizedPlan
  fileName: string
  done: Set<string>
  mode: ViewMode
  onMode: (m: ViewMode) => void
  hasTrackables: boolean
  doneCount: number
  totalCount: number
  activeSectionId: string | null
  onSelectSection: (id: string | null) => void
}

function counts(section: PlanSection, done: Set<string>) {
  const t = sectionItems(section).filter((i) => i.trackable)
  return { total: t.length, done: t.filter((i) => done.has(i.id)).length }
}

export default function Sidebar({
  plan,
  fileName,
  done,
  mode,
  onMode,
  hasTrackables,
  doneCount,
  totalCount,
  activeSectionId,
  onSelectSection,
}: Props) {
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0

  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <div className="sidebar-file" title={fileName}>
          {fileName}
        </div>
        <div className="sidebar-meta">
          {totalCount ? `${totalCount} пункт(ов) · ${plan.sections.length} секций` : plan.format}
        </div>
      </div>

      {totalCount > 0 && (
        <div className="sidebar-prog">
          <div className="sidebar-prog-bar">
            <div className="sidebar-prog-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="sidebar-prog-pct">{pct}%</span>
        </div>
      )}

      <nav className="sidebar-nav">
        {hasTrackables && (
          <button className={`nav-row ${mode === 'today' ? 'active' : ''}`} onClick={() => onMode('today')}>
            <span className="nav-key">⌘1</span>Сегодня
          </button>
        )}
        {plan.sections.length > 0 && (
          <button className={`nav-row ${mode === 'course' ? 'active' : ''}`} onClick={() => onMode('course')}>
            <span className="nav-key">⌘2</span>Курс
          </button>
        )}
        <button className={`nav-row ${mode === 'text' ? 'active' : ''}`} onClick={() => onMode('text')}>
          <span className="nav-key">⌘3</span>Текст файла
        </button>
      </nav>

      {plan.sections.length > 0 && (
        <>
          <div className="sidebar-sub label">Модули</div>
          <div className="modules">
            {plan.sections.map((s) => {
              const c = counts(s, done)
              const state = c.total === 0 ? 'off' : c.done === c.total ? 'done' : c.done > 0 ? 'some' : 'off'
              const active = mode === 'course' && activeSectionId === s.id
              return (
                <button
                  key={s.id}
                  className={`module-row ${active ? 'active' : ''}`}
                  onClick={() => onSelectSection(s.id)}
                  title={s.title}
                >
                  <span className={`module-dot ${state}`} />
                  <span className="module-title">{s.title.split(' (')[0]}</span>
                  {c.total > 0 && <span className="module-count">{c.done}/{c.total}</span>}
                </button>
              )
            })}
          </div>
        </>
      )}
    </aside>
  )
}
