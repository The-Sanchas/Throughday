import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { parseAny } from './core/adapters'
import { flattenItems, sectionItems } from './core/model'
import type { NormalizedPlan, PlanItem, PlanSection } from './core/model'
import { useAppState } from './store/appState'
import type { PersistState, RecentEntry } from '../electron/preload'
import Sidebar from './components/Sidebar'
import Toolbar from './components/Toolbar'
import TodayView from './components/TodayView'
import CalendarView from './components/CalendarView'
import ItemList from './components/ItemList'
import ItemDetail from './components/ItemDetail'
import TextView from './components/TextView'
import EmptyState from './components/EmptyState'

export type ViewMode = 'today' | 'course' | 'text'
export type CourseView = 'calendar' | 'list'

const EMPTY_STATE: PersistState = { done: [], notes: {}, startDate: null }

export default function App() {
  const [plan, setPlan] = useState<NormalizedPlan | null>(null)
  const [fileContent, setFileContent] = useState('')
  const [filePath, setFilePath] = useState<string | null>(null)
  const [loadedState, setLoadedState] = useState<PersistState>(EMPTY_STATE)
  const [recent, setRecent] = useState<RecentEntry[]>([])
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const [mode, setMode] = useState<ViewMode>('today')
  const [courseView, setCourseView] = useState<CourseView>('calendar')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<PlanItem | null>(null)
  const [notchEnabled, setNotchEnabled] = useState(false)

  const { done, toggleDone, notes, setNote, startDate, setStartDate } = useAppState(filePath, loadedState)

  function applyFile(content: string, path: string, state: PersistState, isNew: boolean) {
    const parsed = parseAny(content)
    // Первое открытие: засеваем прогресс из чекбоксов `- [x]` файла и сохраняем.
    let effective = state
    if (isNew) {
      const checkedIds = flattenItems(parsed).filter((i) => i.checked).map((i) => i.id)
      if (checkedIds.length) {
        effective = { ...state, done: [...new Set([...state.done, ...checkedIds])] }
        window.api.saveState(path, effective)
      }
    }
    setLoadedState(effective)
    setPlan(parsed)
    setFileContent(content)
    setFilePath(path)
    setSelected(null)
    setActiveSectionId(null)
    const trackables = flattenItems(parsed).filter((i) => i.trackable)
    setMode(parsed.format === 'raw' ? 'text' : trackables.length ? 'today' : 'course')
    setCourseView(parsed.hasSchedule ? 'calendar' : 'list')
  }

  useEffect(() => {
    window.api.getInitial().then(({ file, state, recent, isNew }) => {
      setRecent(recent)
      if (file) applyFile(file.content, file.path, state, isNew)
    })
    const unsub = window.api.onFileLoaded((res) => {
      applyFile(res.file.content, res.file.path, res.state, res.isNew)
      setRecent(res.recent)
    })
    return unsub
  }, [])

  async function handleOpen() {
    const res = await window.api.openFile()
    if (res) {
      applyFile(res.file.content, res.file.path, res.state, res.isNew)
      setRecent(res.recent)
    }
  }

  async function handleOpenPath(p: string) {
    const res = await window.api.openPath(p)
    if (res) {
      applyFile(res.file.content, res.file.path, res.state, res.isNew)
      setRecent(res.recent)
    }
  }

  const items = useMemo(() => (plan ? flattenItems(plan) : []), [plan])
  const trackables = useMemo(() => items.filter((i) => i.trackable), [items])
  const currentItemId = useMemo(
    () => trackables.find((i) => !done.has(i.id))?.id ?? null,
    [trackables, done],
  )

  // Сохранить новое содержимое файла (из редактора) + переразобрать.
  function saveContent(content: string) {
    if (!filePath) return
    window.api.saveFile(filePath, content)
    setFileContent(content)
    setPlan(parseAny(content))
  }

  // Отметить/снять выполнение. Для generic-чеклистов — ещё и записать `[x]`/`[ ]` в файл.
  function handleToggle(id: string) {
    const nowDone = !done.has(id)
    toggleDone(id)
    if (plan?.format === 'generic' && filePath) {
      const item = items.find((i) => i.id === id)
      if (item && item.line != null) {
        const lines = fileContent.split('\n')
        if (item.line >= 0 && item.line < lines.length) {
          lines[item.line] = lines[item.line].replace(/\[[ xX]\]/, nowDone ? '[x]' : '[ ]')
          const content = lines.join('\n')
          window.api.saveFile(filePath, content)
          setFileContent(content)
        }
      }
    }
  }

  // Стабильная ссылка на актуальный handleToggle для подписки чёлки.
  const toggleRef = useRef(handleToggle)
  toggleRef.current = handleToggle

  const activeSection: PlanSection | null = useMemo(
    () => (plan && activeSectionId ? plan.sections.find((s) => s.id === activeSectionId) ?? null : null),
    [plan, activeSectionId],
  )

  const visibleItems = useMemo(() => {
    const base = activeSection ? sectionItems(activeSection) : items
    const q = search.trim().toLowerCase()
    if (!q) return base
    return base.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        (i.label ?? '').toLowerCase().includes(q) ||
        i.sources.some((s) => s.toLowerCase().includes(q)),
    )
  }, [activeSection, items, search])

  const visibleIds = useMemo(() => new Set(visibleItems.map((i) => i.id)), [visibleItems])

  const notchPayload = useMemo(() => {
    const totalCount = trackables.length
    const doneCount = trackables.filter((i) => done.has(i.id)).length
    const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0
    const curIdx = trackables.findIndex((i) => !done.has(i.id))
    const current =
      curIdx >= 0
        ? { id: trackables[curIdx].id, type: trackables[curIdx].type, topic: trackables[curIdx].title, isDone: false }
        : null
    const next =
      curIdx >= 0
        ? trackables.slice(curIdx + 1, curIdx + 4).map((i) => ({ id: i.id, type: i.type, topic: i.title }))
        : []
    return { current, doneCount, totalCount, pct, next }
  }, [trackables, done])

  useEffect(() => {
    if (notchEnabled) window.api.sendNotchData(notchPayload)
  }, [notchEnabled, notchPayload])

  useEffect(() => {
    const un1 = window.api.onNotchToggle((id) => toggleRef.current(id))
    const un2 = window.api.onNotchClosed(() => setNotchEnabled(false))
    return () => {
      un1()
      un2()
    }
  }, [])

  const toggleNotch = useCallback(() => {
    setNotchEnabled((v) => {
      const next = !v
      if (next) window.api.enableNotch()
      else window.api.disableNotch()
      return next
    })
  }, [])

  const selectSection = useCallback((id: string | null) => {
    setActiveSectionId(id)
    setMode('course')
  }, [])

  // Горячие клавиши переключения режимов (⌘1/⌘2/⌘3).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.metaKey) return
      if (e.key === '1' && trackables.length) {
        e.preventDefault()
        setMode('today')
      } else if (e.key === '2' && plan && plan.sections.length) {
        e.preventDefault()
        setMode('course')
      } else if (e.key === '3') {
        e.preventDefault()
        setMode('text')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [trackables.length, plan])

  if (!plan) return <EmptyState onOpen={handleOpen} recent={recent} onOpenPath={handleOpenPath} />

  const trackableTotal = trackables.length
  const trackableDone = trackables.filter((i) => done.has(i.id)).length
  const showDetail = mode === 'course' && selected

  return (
    <div className="app">
      <Sidebar
        plan={plan}
        fileName={filePath?.split('/').pop() ?? 'Документ'}
        done={done}
        mode={mode}
        onMode={setMode}
        hasTrackables={trackableTotal > 0}
        doneCount={trackableDone}
        totalCount={trackableTotal}
        activeSectionId={activeSectionId}
        onSelectSection={selectSection}
      />
      <div className="main">
        <Toolbar
          plan={plan}
          mode={mode}
          courseView={courseView}
          onCourseView={setCourseView}
          hasSchedule={plan.hasSchedule}
          search={search}
          onSearch={setSearch}
          onOpen={handleOpen}
          startDate={startDate}
          onStartDate={setStartDate}
          notchEnabled={notchEnabled}
          onToggleNotch={toggleNotch}
        />
        <div className="content">
          <div className="content-scroll">
            {mode === 'text' || plan.format === 'raw' ? (
              <TextView content={fileContent} onSave={saveContent} />
            ) : mode === 'today' ? (
              <TodayView
                plan={plan}
                trackables={trackables}
                currentItemId={currentItemId}
                done={done}
                onToggle={handleToggle}
                notes={notes}
                onNote={setNote}
                startDate={startDate}
              />
            ) : courseView === 'calendar' && plan.hasSchedule ? (
              <CalendarView
                plan={plan}
                activeSection={activeSection}
                visibleIds={visibleIds}
                done={done}
                onToggle={handleToggle}
                onSelect={setSelected}
                selectedId={selected?.id ?? null}
                currentItemId={currentItemId}
                startDate={startDate}
              />
            ) : (
              <ItemList
                plan={plan}
                activeSection={activeSection}
                visibleIds={visibleIds}
                done={done}
                onToggle={handleToggle}
                onSelect={setSelected}
                selectedId={selected?.id ?? null}
                currentItemId={currentItemId}
                startDate={startDate}
              />
            )}
          </div>
          {showDetail && (
            <ItemDetail
              item={selected}
              isDone={done.has(selected.id)}
              onToggle={() => handleToggle(selected.id)}
              onClose={() => setSelected(null)}
              note={notes[selected.id] ?? ''}
              onNote={(text) => setNote(selected.id, text)}
              startDate={startDate}
            />
          )}
        </div>
      </div>
    </div>
  )
}
