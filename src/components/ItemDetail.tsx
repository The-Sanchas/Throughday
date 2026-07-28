import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { PlanItem } from '../core/model'
import { TYPE_META } from '../core/model'
import { dateForDayNumber, formatFull } from '../lib/schedule'

interface Props {
  item: PlanItem
  isDone: boolean
  onToggle: () => void
  onClose: () => void
  note: string
  onNote: (text: string) => void
  startDate: string | null
}

const URL_RE = /\b(?:https?:\/\/)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s»)]*)?/i

function toUrl(match: string): string {
  return /^https?:\/\//i.test(match) ? match : `https://${match}`
}

function Source({ text }: { text: string }) {
  const m = text.match(URL_RE)
  if (!m) return <span>{text}</span>
  const before = text.slice(0, m.index)
  const after = text.slice(m.index! + m[0].length)
  const url = toUrl(m[0])
  return (
    <span>
      {before}
      <a
        href={url}
        onClick={(e) => {
          e.preventDefault()
          window.api.openExternal(url)
        }}
      >
        {m[0]}
      </a>
      {after}
    </span>
  )
}

export default function ItemDetail({
  item,
  isDone,
  onToggle,
  onClose,
  note,
  onNote,
  startDate,
}: Props) {
  const meta = TYPE_META[item.type]
  const date =
    startDate && item.dayNumbers.length
      ? formatFull(dateForDayNumber(startDate, item.dayNumbers[0]))
      : null
  return (
    <aside className="detail">
      <div className="detail-head">
        <div className="detail-head-left">
          {item.label && <span className="day-id big">{item.label}</span>}
          <span className={`type-badge ${meta.className}`}>{meta.label}</span>
        </div>
        <button className="icon-btn" onClick={onClose} title="Закрыть">
          ✕
        </button>
      </div>

      {date && <div className="detail-date">📅 {date}</div>}

      {item.trackable && (
        <label className={`detail-done ${isDone ? 'on' : ''}`}>
          <input type="checkbox" checked={isDone} onChange={onToggle} />
          {isDone ? 'Выполнено' : 'Отметить выполненным'}
        </label>
      )}

      <div className="detail-section">
        <div className="detail-label">{item.label ? 'Тема' : 'Пункт'}</div>
        <div className="detail-topic markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.title}</ReactMarkdown>
        </div>
      </div>

      {item.sources.length > 0 && (
        <div className="detail-section">
          <div className="detail-label">Источники</div>
          <ul className="detail-sources">
            {item.sources.map((s, i) => (
              <li key={i}>
                <Source text={s} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="detail-section">
        <div className="detail-label">Заметка</div>
        <textarea
          className="detail-note"
          placeholder="Что понял, что осталось, ссылки…"
          value={note}
          onChange={(e) => onNote(e.target.value)}
          rows={4}
        />
      </div>

      <div className="detail-section">
        <div className="detail-label">Исходная строка</div>
        <pre className="detail-raw">{item.raw}</pre>
      </div>
    </aside>
  )
}
