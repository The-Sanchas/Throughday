import type { RecentEntry } from '../../electron/preload'

interface Props {
  onOpen: () => void
  recent: RecentEntry[]
  onOpenPath: (path: string) => void
}

export default function EmptyState({ onOpen, recent, onOpenPath }: Props) {
  return (
    <div className="empty">
      <div className="empty-card">
        <div className="empty-emoji">📚</div>
        <h1>Throughday</h1>
        <p>
          Открой markdown-план (например <code>devops-daily-plan.md</code>) — приложение
          разберёт модули, недели и дни, покажет курс и позволит отмечать прогресс. Или
          открой любой <code>.md</code> — покажем как есть.
        </p>
        <button className="btn-primary" onClick={onOpen}>
          Открыть файл…
        </button>

        {recent.length > 0 && (
          <div className="recent">
            <div className="label recent-label">Недавние</div>
            <div className="recent-list">
              {recent.map((r) => (
                <button key={r.path} className="recent-card" onClick={() => onOpenPath(r.path)} title={r.path}>
                  <span className="recent-name">{r.name}</span>
                  <span className="recent-path">{r.path.replace(/^.*\/(?=[^/]+\/[^/]+$)/, '…/')}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
