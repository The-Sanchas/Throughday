import { app, BrowserWindow, Menu, dialog, ipcMain, shell } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import { createNotch, destroyNotch, isNotchOpen, pushNotchData, setNotchExpanded } from './notch'
import type { NotchPayload } from './preload'

// vite-plugin-electron предоставляет эти переменные окружения.
const DIST_ELECTRON = __dirname
const DIST = path.join(DIST_ELECTRON, '../dist')
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

interface LoadedFile {
  path: string
  content: string
}

let win: BrowserWindow | null = null

const PRELOAD = path.join(DIST_ELECTRON, 'preload.js')

/** Загрузить в окно нужный вид: основной или «чёлку» (по hash-роуту). */
function loadView(w: BrowserWindow, view: 'main' | 'notch') {
  const hash = view === 'notch' ? '#notch' : ''
  if (VITE_DEV_SERVER_URL) {
    w.loadURL(VITE_DEV_SERVER_URL + hash)
  } else {
    w.loadFile(path.join(DIST, 'index.html'), view === 'notch' ? { hash: 'notch' } : {})
  }
}

function configPath() {
  return path.join(app.getPath('userData'), 'config.json')
}
function progressPath() {
  return path.join(app.getPath('userData'), 'progress.json')
}

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T
  } catch {
    return fallback
  }
}
function writeJson(file: string, data: unknown) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8')
  } catch (err) {
    console.error('Не удалось записать', file, err)
  }
}

function loadFileFromDisk(filePath: string): LoadedFile | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    return { path: filePath, content }
  } catch {
    return null
  }
}

/** Показать диалог выбора .md, прочитать и запомнить как «последний открытый». */
async function openFileDialog(): Promise<LoadedFile | null> {
  const result = await dialog.showOpenDialog({
    title: 'Открыть план обучения',
    filters: [{ name: 'Markdown', extensions: ['md', 'markdown', 'txt'] }],
    properties: ['openFile'],
  })
  if (result.canceled || result.filePaths.length === 0) return null
  const loaded = loadFileFromDisk(result.filePaths[0])
  if (loaded) writeJson(configPath(), { lastFile: loaded.path })
  return loaded
}

function createWindow() {
  win = new BrowserWindow({
    width: 1240,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0f1117',
    webPreferences: {
      preload: PRELOAD,
    },
  })

  loadView(win, 'main')

  // Закрытие основного окна гасит и чёлку.
  win.on('closed', () => {
    destroyNotch()
    win = null
  })
}

function buildMenu() {
  const isMac = process.platform === 'darwin'
  const template: Electron.MenuItemConstructorOptions[] = [
    ...(isMac
      ? [{ role: 'appMenu' as const }]
      : []),
    {
      label: 'Файл',
      submenu: [
        {
          label: 'Открыть план…',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            const loaded = await openFileDialog()
            if (loaded && win) win.webContents.send('file-loaded', loaded)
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
  // Начальное состояние: последний открытый файл + сохранённое состояние.
  ipcMain.handle('app:getInitial', () => {
    const { lastFile } = readJson<{ lastFile?: string }>(configPath(), {})
    const file = lastFile ? loadFileFromDisk(lastFile) : null
    const state = readJson(progressPath(), {
      done: [] as string[],
      notes: {} as Record<string, string>,
      startDate: null as string | null,
    })
    return {
      file,
      state: {
        done: state.done ?? [],
        notes: state.notes ?? {},
        startDate: state.startDate ?? null,
      },
    }
  })

  ipcMain.handle('app:openFile', () => openFileDialog())

  ipcMain.on('app:saveState', (_evt, state: unknown) => {
    writeJson(progressPath(), state)
  })

  ipcMain.on('app:openExternal', (_evt, url: string) => {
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
  // Нажатие «Выполнено» в чёлке → в основное окно (единый источник правды).
  ipcMain.on('notch:toggle', (_e, dayId: string) => win?.webContents.send('notch:toggle', dayId))

  buildMenu()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
