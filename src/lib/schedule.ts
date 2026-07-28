/**
 * Проекция учебных дней (Д1, Д2, …) на реальные даты.
 * Модель плана: 5 учебных дней в неделю, суббота/воскресенье — отдых.
 * Это ориентир «если держать темп от даты старта», без учёта фактических сдвигов.
 */

/** "YYYY-MM-DD" → локальная дата (полдень, чтобы не ловить сдвиги TZ). */
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d, 12, 0, 0)
}

/** Дата → "YYYY-MM-DD" (локальная). */
export function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function isWeekend(d: Date): boolean {
  const wd = d.getDay()
  return wd === 0 || wd === 6
}

/** Ближайший будний день не раньше d. */
function snapToWeekday(d: Date): Date {
  const out = new Date(d)
  while (isWeekend(out)) out.setDate(out.getDate() + 1)
  return out
}

/** Прибавить n учебных (будних) дней к дате. */
function addBusinessDays(from: Date, n: number): Date {
  const out = new Date(from)
  let left = n
  while (left > 0) {
    out.setDate(out.getDate() + 1)
    if (!isWeekend(out)) left--
  }
  return out
}

/** Дата учебного дня №dayNumber (Д1 = дата старта, снапнутая на будний день). */
export function dateForDayNumber(startISO: string, dayNumber: number): Date {
  const start = snapToWeekday(parseISO(startISO))
  return addBusinessDays(start, dayNumber - 1)
}

const SHORT = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })
const FULL = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function formatShort(d: Date): string {
  return SHORT.format(d)
}
export function formatFull(d: Date): string {
  return FULL.format(d)
}

/** Тот же день (без времени)? */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}
