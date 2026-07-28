import { contextBridge, ipcRenderer } from 'electron'

export interface LoadedFile {
  path: string
  content: string
}

export interface PersistState {
  done: string[]
  notes: Record<string, string>
  startDate: string | null
}

export interface RecentEntry {
  path: string
  name: string
}

/** Результат открытия файла: сам файл + его прогресс + недавние + новый ли файл. */
export interface OpenResult {
  file: LoadedFile
  state: PersistState
  recent: RecentEntry[]
  /** true, если у файла ещё нет сохранённого прогресса (первое открытие). */
  isNew: boolean
}

/** Компактная сводка для окна-«чёлки». */
export interface NotchPayload {
  current: { id: string; type: string; topic: string; isDone: boolean } | null
  doneCount: number
  totalCount: number
  pct: number
  next: { id: string; type: string; topic: string }[]
}

const api = {
  /** Стартовое состояние: последний файл + его прогресс + недавние. */
  getInitial: (): Promise<{
    file: LoadedFile | null
    state: PersistState
    recent: RecentEntry[]
    isNew: boolean
  }> => ipcRenderer.invoke('app:getInitial'),

  /** Диалог выбора .md. */
  openFile: (): Promise<OpenResult | null> => ipcRenderer.invoke('app:openFile'),

  /** Открыть конкретный путь (напр. из недавних) без диалога. */
  openPath: (path: string): Promise<OpenResult | null> => ipcRenderer.invoke('app:openPath', path),

  /** Сохранить состояние конкретного файла (по пути). */
  saveState: (path: string, state: PersistState): void =>
    ipcRenderer.send('app:saveState', { path, state }),

  /** Записать новое содержимое markdown-файла на диск. */
  saveFile: (path: string, content: string): void =>
    ipcRenderer.send('app:saveFile', { path, content }),

  /** Открыть ссылку в системном браузере. */
  openExternal: (url: string): void => ipcRenderer.send('app:openExternal', url),

  /** Открытие файла из меню «Файл → Открыть план…». */
  onFileLoaded: (cb: (result: OpenResult) => void): (() => void) => {
    const listener = (_evt: unknown, result: OpenResult) => cb(result)
    ipcRenderer.on('file-loaded', listener)
    return () => ipcRenderer.removeListener('file-loaded', listener)
  },

  // ---- Чёлка ----
  enableNotch: (): void => ipcRenderer.send('notch:enable'),
  disableNotch: (): void => ipcRenderer.send('notch:disable'),
  sendNotchData: (payload: NotchPayload): void => ipcRenderer.send('notch:data', payload),
  onNotchToggle: (cb: (dayId: string) => void): (() => void) => {
    const listener = (_e: unknown, id: string) => cb(id)
    ipcRenderer.on('notch:toggle', listener)
    return () => ipcRenderer.removeListener('notch:toggle', listener)
  },
  onNotchClosed: (cb: () => void): (() => void) => {
    const listener = () => cb()
    ipcRenderer.on('notch:closed', listener)
    return () => ipcRenderer.removeListener('notch:closed', listener)
  },
  onNotchData: (cb: (payload: NotchPayload) => void): (() => void) => {
    const listener = (_e: unknown, p: NotchPayload) => cb(p)
    ipcRenderer.on('notch:data', listener)
    return () => ipcRenderer.removeListener('notch:data', listener)
  },
  notchToggleDone: (dayId: string): void => ipcRenderer.send('notch:toggle', dayId),
  notchSetExpanded: (expanded: boolean): void => ipcRenderer.send('notch:setExpanded', expanded),
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
