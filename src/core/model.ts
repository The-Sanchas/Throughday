// Нормализованная модель — единый контракт между парсерами (адаптерами) и UI.

export type ItemType = 'theory' | 'practice' | 'mixed' | 'buffer' | 'task' | 'plain'

export interface PlanItem {
  /** Стабильный ID в пределах файла (ключ прогресса). */
  id: string
  /** Короткая метка для отображения (напр. «Д6»), если есть. */
  label?: string
  title: string
  type: ItemType
  sources: string[]
  /** Развёрнутые номера учебных дней: [41,42,43] или [] — для календаря. */
  dayNumbers: number[]
  /** Можно ли отметить выполненным (день/чекбокс). */
  trackable: boolean
  /** Исходное состояние чекбокса `- [x]` из файла (для generic-чеклистов). */
  checked?: boolean
  /** Номер исходной строки (0-based) — для записи чекбокса обратно в файл. */
  line?: number
  raw: string
}

export interface PlanSection {
  id: string
  title: string
  /** Уровень заголовка (2 = ##, 3 = ### …). */
  level: number
  /** Короткий бейдж (напр. номер модуля). */
  badge?: string
  items: PlanItem[]
  children: PlanSection[]
  /** Сырой markdown, если секция без структурированных пунктов (напр. текстовый модуль). */
  body?: string
}

export interface NormalizedPlan {
  title: string
  format: string
  intro?: string
  sections: PlanSection[]
  /** Есть ли у пунктов номера дней → показывать календарь. */
  hasSchedule: boolean
  /** Для формата 'raw' — весь исходный markdown. */
  rawMarkdown?: string
}

/** Все пункты по дереву секций в порядке следования. */
export function flattenItems(plan: NormalizedPlan): PlanItem[] {
  const out: PlanItem[] = []
  const walk = (s: PlanSection) => {
    out.push(...s.items)
    s.children.forEach(walk)
  }
  plan.sections.forEach(walk)
  return out
}

/** Пункты одной секции (с учётом вложенных). */
export function sectionItems(section: PlanSection): PlanItem[] {
  const out: PlanItem[] = [...section.items]
  section.children.forEach((c) => out.push(...sectionItems(c)))
  return out
}

/** Только трекаемые пункты. */
export function trackableItems(items: PlanItem[]): PlanItem[] {
  return items.filter((i) => i.trackable)
}

/** Пункты секции, непосредственно содержащей данный пункт (для «полосы недели»). */
export function siblingsOf(plan: NormalizedPlan, itemId: string): PlanItem[] {
  let found: PlanItem[] = []
  const walk = (s: PlanSection) => {
    if (s.items.some((i) => i.id === itemId)) found = s.items
    s.children.forEach(walk)
  }
  plan.sections.forEach(walk)
  return found
}

/** Детерминированный короткий хэш строки (djb2) — для стабильных ID пунктов. */
export function hashId(input: string): string {
  let h = 5381
  for (let i = 0; i < input.length; i++) h = (h * 33) ^ input.charCodeAt(i)
  return (h >>> 0).toString(36)
}

export const TYPE_META: Record<ItemType, { short: string; label: string; className: string }> = {
  theory: { short: 'Т', label: 'Теория', className: 'theory' },
  practice: { short: 'П', label: 'Практика', className: 'practice' },
  mixed: { short: 'Т+П', label: 'Теория + практика', className: 'mixed' },
  buffer: { short: '—', label: 'Буфер / отдых', className: 'buffer' },
  task: { short: '✓', label: 'Задача', className: 'task' },
  plain: { short: '•', label: 'Пункт', className: 'plain' },
}
