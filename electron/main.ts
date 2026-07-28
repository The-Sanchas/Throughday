import { app, BrowserWindow, Menu, dialog, ipcMain, shell } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import { createNotch, destroyNotch, isNotchOpen, pushNotchData, setNotchExpanded } from './notch'
import type { NotchPayload, PersistState, RecentEntry, LoadedFile, OpenResult } from './preload'

const DIST_ELECTRON = __dirname
const DIST = path.join(DIST_ELECTRON, '../dist')
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

let win: BrowserWindow | null = null
const PRELOAD = path.join(DIST_ELECTRON, 'preload.js')

// Белый список путей, которые приложение реально открывало.
// Запись на диск разрешена ТОЛЬКО в эти пути (защита от произвольной записи через IPC).
const openedPaths = new Set<string>()
const MD_EXT = /\.(md|markdown|txt)$/i
function isWritable(p: string): boolean {
  return openedPaths.has(path.resolve(p)) && MD_EXT.test(p)
}

function loadView(w: BrowserWindow, view: 'main' | 'notch') {
  const hash = view === 'notch' ? '#notch' : ''
  if (VITE_DEV_SERVER_URL) w.loadURL(VITE_DEV_SERVER_URL + hash)
  else w.loadFile(path.join(DIST, 'index.html'), view === 'notch' ? { hash: 'notch' } : {})
}

// ---------- Persistent store (v2, per-file) ----------
interface Store {
  version: 2
  files: Record<string, PersistState>
  recent: string[]
  lastFile: string | null
}
const EMPTY_STATE: PersistState = { done: [], notes: {}, startDate: null }

function storePath() {
  return path.join(app.getPath('userData'), 'progress.json')
}
function legacyConfigPath() {
  return path.join(app.getPath('userData'), 'config.json')
}

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T
  } catch {
    return fallback
  }
}

function readStore(): Store {
  const raw = readJson<Record<string, unknown>>(storePath(), {})
  // Уже v2.
  if (raw && raw.version === 2) {
    return {
      version: 2,
      files: (raw.files as Record<string, PersistState>) ?? {},
      recent: (raw.recent as string[]) ?? [],
      lastFile: (raw.lastFile as string | null) ?? null,
    }
  }
  // Миграция старого формата { done, notes, startDate } → v2 под lastFile из config.json.
  const legacy = raw as Partial<PersistState>
  const { lastFile } = readJson<{ lastFile?: string }>(legacyConfigPath(), {})
  const store: Store = { version: 2, files: {}, recent: [], lastFile: lastFile ?? null }
  if (lastFile && (legacy.done || legacy.notes || legacy.startDate)) {
    store.files[lastFile] = {
      done: legacy.done ?? [],
      notes: legacy.notes ?? {},
      startDate: legacy.startDate ?? null,
    }
    store.recent = [lastFile]
  }
  return store
}

function writeStore(store: Store) {
  try {
    fs.writeFileSync(storePath(), JSON.stringify(store, null, 2), 'utf-8')
  } catch (err) {
    console.error('Не удалось записать store', err)
  }
}

function recentEntries(store: Store): RecentEntry[] {
  return store.recent
    .filter((p) => fs.existsSync(p))
    .map((p) => ({ path: p, name: path.basename(p) }))
}

function recordOpen(store: Store, filePath: string) {
  store.lastFile = filePath
  store.recent = [filePath, ...store.recent.filter((p) => p !== filePath)].slice(0, 8)
  writeStore(store)
  app.addRecentDocument(filePath)
}

function loadFromDisk(filePath: string): LoadedFile | null {
  try {
    return { path: filePath, content: fs.readFileSync(filePath, 'utf-8') }
  } catch {
    return null
  }
}

/** Открыть путь: прочитать, записать в недавние, вернуть файл+состояние+недавние. */
function openByPath(filePath: string): OpenResult | null {
  const file = loadFromDisk(filePath)
  if (!file) return null
  openedPaths.add(path.resolve(filePath))
  const store = readStore()
  const isNew = !(filePath in store.files)
  recordOpen(store, filePath)
  return { file, state: store.files[filePath] ?? EMPTY_STATE, recent: recentEntries(store), isNew }
}

async function openFileDialog(): Promise<OpenResult | null> {
  const result = await dialog.showOpenDialog({
    title: 'Открыть план',
    filters: [{ name: 'Markdown', extensions: ['md', 'markdown', 'txt'] }],
    properties: ['openFile'],
  })
  if (result.canceled || result.filePaths.length === 0) return null
  return openByPath(result.filePaths[0])
}

function createWindow() {
  win = new BrowserWindow({
    width: 1240,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1b1c1e',
    webPreferences: { preload: PRELOAD },
  })
  loadView(win, 'main')
  win.on('closed', () => {
    destroyNotch()
    win = null
  })
}

function buildMenu() {
  const isMac = process.platform === 'darwin'
  const template: Electron.MenuItemConstructorOptions[] = [
    ...(isMac ? [{ role: 'appMenu' as const }] : []),
    {
      label: 'Файл',
      submenu: [
        {
          label: 'Открыть план…',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            const res = await openFileDialog()
            if (res && win) win.webContents.send('file-loaded', res)
          },
        },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' },
      ],
    },
    { role: 'editMenu' },
    { role: 'viewMenu' },
    { role: 'windowMenu' },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

app.whenReady().then(() => {
  ipcMain.handle('app:getInitial', () => {
    const store = readStore()
    const lastFile = store.lastFile
    const file = lastFile ? loadFromDisk(lastFile) : null
    if (file && lastFile) openedPaths.add(path.resolve(lastFile))
    const isNew = lastFile ? !(lastFile in store.files) : false
    const state = lastFile ? store.files[lastFile] ?? EMPTY_STATE : EMPTY_STATE
    return { file, state, recent: recentEntries(store), isNew }
  })

  ipcMain.handle('app:openFile', () => openFileDialog())
  ipcMain.handle('app:openPath', (_e, p: string) => openByPath(p))

  ipcMain.on('app:saveState', (_e, { path: p, state }: { path: string; state: PersistState }) => {
    // Прогресс сохраняем только для реально открытых файлов.
    if (!openedPaths.has(path.resolve(p))) return
    const store = readStore()
    store.files[p] = state
    writeStore(store)
  })

  ipcMain.on('app:saveFile', (_e, { path: p, content }: { path: string; content: string }) => {
    // Пишем на диск ТОЛЬКО в ранее открытые markdown-файлы (не доверяем пути из рендерера).
    if (!isWritable(p)) {
      console.warn('app:saveFile: запись отклонена для пути', p)
      return
    }
    try {
      fs.writeFileSync(path.resolve(p), content, 'utf-8')
    } catch (err) {
      console.error('Не удалось записать файл', p, err)
    }
  })

  ipcMain.on('app:openExternal', (_e, url: string) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url)
  })

  // ---- Чёлка ----
  ipcMain.on('notch:enable', () => {
    if (isNotchOpen()) return
    createNotch({
      preload: PRELOAD,
      loadInto: (w) => loadView(w, 'notch'),
      onClosed: () => win?.webContents.send('notch:closed'),
    })
  })
  ipcMain.on('notch:disable', () => destroyNotch())
  ipcMain.on('notch:data', (_e, payload: NotchPayload) => pushNotchData(payload))
  ipcMain.on('notch:setExpanded', (_e, expanded: boolean) => setNotchExpanded(expanded))
  ipcMain.on('notch:toggle', (_e, dayId: string) => win?.webContents.send('notch:toggle', dayId))

  buildMenu()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })

  // Открытие через Dock / «Файл → Открыть недавние» (macOS).
  app.on('open-file', (event, p) => {
    event.preventDefault()
    const res = openByPath(p)
    if (res && win) win.webContents.send('file-loaded', res)
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
