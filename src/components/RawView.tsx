import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/** Простой рендер markdown для нераспознанных файлов. */
export default function RawView({ markdown }: { markdown: string }) {
  return (
    <div className="raw-view markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  )
}
