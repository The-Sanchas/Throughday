import type { PlanItem, PlanSection } from '../model'
import { hashId } from '../model'
import type { PlanAdapter } from './types'

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*$/
// Флаг m — чтобы detect() через .test(md) видел чекбоксы на любой строке.
const TASK_RE = /^\s*[-*+]\s+\[([ xX])\]\s+(.+?)\s*$/m

/**
 * Универсальный адаптер: любой markdown с GFM-чеклистами (`- [ ]` / `- [x]`).
 * Заголовки `#/##/###…` → вложенные секции, чекбоксы → трекаемые пункты.
 */
export const genericAdapter: PlanAdapter = {
  name: 'generic',

  detect(md) {
    // Работаем только если есть хотя бы один чекбокс — иначе это просто текст (raw).
    return TASK_RE.test(md) ? 0.7 : 0
  },

  parse(md) {
    const lines = md.split('\n')
    const root: PlanSection[] = []
    const stack: PlanSection[] = [] // открытые секции по глубине
    let title = 'Документ'
    let titleUsed = false
    let itemIndex = 0

    const pushSection = (level: number, name: string) => {
      const section: PlanSection = {
        id: `s${hashId(name + '#' + root.length + stack.length)}`,
        title: name,
        level,
        items: [],
        children: [],
      }
      while (stack.length && stack[stack.length - 1].level >= level) stack.pop()
      if (stack.length) stack[stack.length - 1].children.push(section)
      else root.push(section)
      stack.push(section)
      return section
    }

    const ensureSection = (): PlanSection => {
      if (stack.length) return stack[stack.length - 1]
      return pushSection(2, 'Задачи') // пункты до первого заголовка
    }

    lines.forEach((line, lineNo) => {
      const task = line.match(TASK_RE)
      if (task) {
        const checked = task[1].toLowerCase() === 'x'
        const text = task[2].trim()
        const item: PlanItem = {
          id: `t${hashId(text + '#' + itemIndex)}`,
          title: text,
          type: 'task',
          sources: [],
          dayNumbers: [],
          trackable: true,
          checked,
          line: lineNo,
          raw: line.trim(),
        }
        itemIndex++
        ensureSection().items.push(item)
        return
      }

      const h = line.match(HEADING_RE)
      if (h) {
        const level = h[1].length
        const name = h[2].trim()
        // Первый H1 — заголовок плана, а не секция.
        if (level === 1 && !titleUsed) {
          title = name
          titleUsed = true
          return
        }
        pushSection(level, name)
      }
    })

    // Выкидываем пустые секции (заголовки без задач и без вложенных задач).
    const prune = (sections: PlanSection[]): PlanSection[] =>
      sections
        .map((s) => ({ ...s, children: prune(s.children) }))
        .filter((s) => s.items.length > 0 || s.children.length > 0)

    return {
      title,
      format: 'generic',
      sections: prune(root),
      hasSchedule: false,
    }
  },
}
