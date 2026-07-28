import { BrowserWindow, screen } from 'electron'

let notchWin: BrowserWindow | null = null
let lastData: unknown = null

// Приблизительная геометрия. Точную ширину выреза macOS в Electron не отдаёт —
// это подбирается вручную под конкретную модель (14"/16" отличаются).
const NOTCH_WIDTH = 200
const COLLAPSED_H = 32
const EXPANDED_W = 580
const EXPANDED_H = 200

function place(expanded: boolean) {
  if (!notchWin) return
  const d = screen.getPrimaryDisplay()
  const { x, y, width } = d.bounds
  const w = expanded ? EXPANDED_W : NOTCH_WIDTH
  const h = expanded ? EXPANDED_H : COLLAPSED_H
  notchWin.setBounds({ x: Math.round(x + (width - w) / 2), y, width: w, height: h }, false)
}

interface CreateOpts {
  preload: string
  loadInto: (win: BrowserWindow) => void
  onClosed: () => void
}

export function createNotch({ preload, loadInto, onClosed }: CreateOpts) {
  if (notchWin) return
  notchWin = new BrowserWindow({
    width: NOTCH_WIDTH,
    height: COLLAPSED_H,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    hasShadow: false,
    roundedCorners: false,
    skipTaskbar: true,
    fullscreenable: false,
    minimizable: false,
    maximizable: false,
    backgroundColor: '#00000000',
    webPreferences: { preload },
  })
  // Уровень выше системного меню + видимость на всех рабочих столах и поверх фуллскрина.
  // skipTransformProcessType: НЕ переводить приложение в режим «аксессуар»,
  // иначе иконка пропадает из дока.
  notchWin.setAlwaysOnTop(true, 'screen-saver')
  notchWin.setVisibleOnAllWorkspaces(true, {
    visibleOnFullScreen: true,
    skipTransformProcessType: true,
  })
  place(false)
  loadInto(notchWin)

  notchWin.webContents.on('did-finish-load', () => {
    if (lastData) notchWin?.webContents.send('notch:data', lastData)
  })
  notchWin.on('closed', () => {
    notchWin = null
    onClosed()
  })
}

export function destroyNotch() {
  if (notchWin) {
    const w = notchWin
    notchWin = null
    w.destroy()
  }
}

export function isNotchOpen(): boolean {
  return !!notchWin
}

export function pushNotchData(data: unknown) {
  lastData = data
  notchWin?.webContents.send('notch:data', data)
}

export function setNotchExpanded(expanded: boolean) {
  place(expanded)
}
