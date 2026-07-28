export default function EmptyState({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="empty">
      <div className="empty-card">
        <div className="empty-emoji">📚</div>
        <h1>Помощник по обучению</h1>
        <p>
          Открой markdown-план курса (например <code>devops-daily-plan.md</code>) —
          приложение разберёт модули, недели и дни, покажет календарь и позволит
          отмечать прогресс.
        </p>
        <button className="btn-primary" onClick={onOpen}>
          Открыть план…
        </button>
      </div>
    </div>
  )
}
