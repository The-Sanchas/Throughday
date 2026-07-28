import type { NormalizedPlan } from '../core/model'
import type { CourseView, ViewMode } from '../App'

interface Props {
  plan: NormalizedPlan
  mode: ViewMode
  courseView: CourseView
  onCourseView: (v: CourseView) => void
  hasSchedule: boolean
  search: string
  onSearch: (s: string) => void
  onOpen: () => void
  startDate: string | null
  onStartDate: (iso: string | null) => void
  notchEnabled: boolean
  onToggleNotch: () => void
}

const MODE_LABEL: Record<ViewMode, string> = {
  today: 'Сегодня',
  course: 'Курс',
  text: 'Текст файла',
}

export default function Toolbar({
  plan,
  mode,
  courseView,
  onCourseView,
  hasSchedule,
  search,
  onSearch,
  onOpen,
  startDate,
  onStartDate,
  notchEnabled,
  onToggleNotch,
}: Props) {
  return (
    <div className="toolbar">
      <div className="toolbar-crumb">
        <span>{MODE_LABEL[mode]}</span>
        <span className="format-tag">{plan.format}</span>
      </div>

      <span style={{ flex: 1 }} />

      {mode === 'course' && (
        <input
          className="search"
          type="search"
          placeholder="Поиск ⌘K"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      )}

      {hasSchedule && mode !== 'text' && (
        <label className="start-date" title="Дата старта — дни разложатся по датам">
          Старт
          <input
            type="date"
            value={startDate ?? ''}
            onChange={(e) => onStartDate(e.target.value || null)}
          />
        </label>
      )}

      {mode === 'course' && hasSchedule && (
        <div className="segmented">
          <button className={courseView === 'calendar' ? 'active' : ''} onClick={() => onCourseView('calendar')}>
            Недели
          </button>
          <button className={courseView === 'list' ? 'active' : ''} onClick={() => onCourseView('list')}>
            Список
          </button>
        </div>
      )}

      <button
        className={`btn-ghost ${notchEnabled ? 'active' : ''}`}
        onClick={onToggleNotch}
        title="Показать текущий день в чёлке"
      >
        Чёлка
      </button>

      <button className="btn-accent" onClick={onOpen}>
        Открыть…
      </button>
    </div>
  )
}
