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

/** Компактная сводка для окна-«чёлки». */
export interface NotchPayload {
  current: { id: string; type: string; topic: string; isDone: boolean } | null
  doneCount: number
  totalCount: number
  pct: number
  next: { id: string; type: string; topic: string }[]
}

const api = {
  /** Последний открытый файл + сохранённое состояние при старте. */
  getInitial: (): Promise<{ file: LoadedFile | null; state: PersistState }> =>
    ipcRenderer.invoke('app:getInitial'),

  /** Открыть диалог выбора .md-файла. */
  openFile: (): Promise<LoadedFile | null> => ipcRenderer.invoke('app:openFile'),

  /** Сохранить всё состояние (прогресс, заметки, дата старта). */
  saveState: (state: PersistState): void => ipcRenderer.send('app:saveState', state),

  /** Открыть ссылку в системном браузере. */
  openExternal: (url: string): void => ipcRenderer.send('app:openExternal', url),

  /** Подписка на открытие файла из меню «Файл → Открыть план…». */
  onFileLoaded: (cb: (file: LoadedFile) => void): (() => void) => {
    const listener = (_evt: unknown, file: LoadedFile) => cb(file)
    ipcRenderer.on('file-loaded', listener)
    return () => ipcRenderer.removeListener('file-loaded', listener)
  },

  // ---- Чёлка (управляется из основного окна) ----
  enableNotch: (): void => ipcRenderer.send('notch:enable'),
  disableNotch: (): void => ipcRenderer.send('notch:disable'),
  /** Отправить свежую сводку в окно-чёлку. */
  sendNotchData: (payload: NotchPayload): void => ipcRenderer.send('notch:data', payload),
  /** Основное окно: узнать о нажатии «Выполнено» в чёлке. */
  onNotchToggle: (cb: (dayId: string) => void): (() => void) => {
    const listener = (_e: unknown, id: string) => cb(id)
    ipcRenderer.on('notch:toggle', listener)
    return () => ipcRenderer.removeListener('notch:toggle', listener)
  },
  /** Основное окно: узнать, что чёлку закрыли (напр. пользователем). */
  onNotchClosed: (cb: () => void): (() => void) => {
    const listener = () => cb()
    ipcRenderer.on('notch:closed', listener)
    return () => ipcRenderer.removeListener('notch:closed', listener)
  },

  // ---- Внутри окна-чёлки ----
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
