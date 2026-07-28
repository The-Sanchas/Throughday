import type { PlanItem, PlanSection, ItemType } from '../model'
import type { PlanAdapter } from './types'

const MODULE_RE = /^##\s+МОДУЛЬ\s+(\d+)\.\s+(.+)$/
const H2_RE = /^##\s+(.+)$/
const WEEK_RE = /^###\s+Недел[яи]\s+([\d\s–—-]+?)\s*—\s*(.+)$/
const DAY_RE = /^[-*]\s+\*\*Д([\d\s–—-]+?)\s+\[([^\]]+)\]\*\*\s+(.+)$/
const DASH = /[–—-]/

function mapType(raw: string): ItemType {
  const t = raw.trim()
  if (t === 'Т') return 'theory'
  if (t === 'П') return 'practice'
  if (t === 'Т+П') return 'mixed'
  return 'buffer'
}

function expandNumbers(rawNums: string): number[] {
  const parts = rawNums.trim().split(DASH).map((s) => parseInt(s.trim(), 10))
  if (parts.length === 1 && !Number.isNaN(parts[0])) return [parts[0]]
  const [start, end] = parts
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
    return Number.isNaN(start) ? [] : [start]
  }
  const out: number[] = []
  for (let n = start; n <= end; n++) out.push(n)
  return out
}

function splitTopicSources(rest: string): { topic: string; sources: string[] } {
  const trimmed = rest.trim()
  const idx = trimmed.search(/\.\s+—\s+/)
  if (idx === -1) return { topic: trimmed.replace(/\.\s*$/, ''), sources: [] }
  const topic = trimmed.slice(0, idx)
  const sourcePart = trimmed.slice(idx).replace(/^\.\s+—\s+/, '').replace(/\.\s*$/, '')
  const sources = sourcePart
    .split(/\s+\+\s+|\s*;\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
  return { topic, sources }
}

function dayItem(numsRaw: string, typeRaw: string, rest: string, line: string): PlanItem {
  const id = `Д${numsRaw.trim().replace(/\s+/g, '')}`
  const { topic, sources } = splitTopicSources(rest)
  return {
    id,
    label: id,
    title: topic,
    type: mapType(typeRaw),
    sources,
    dayNumbers: expandNumbers(numsRaw),
    trackable: true,
    raw: line.trim(),
  }
}

export const devopsAdapter: PlanAdapter = {
  name: 'devops',

  detect(md) {
    const hasModules = /^##\s+МОДУЛЬ\s+\d+\./m.test(md)
    const hasDays = /^[-*]\s+\*\*Д[\d\s–—-]+\s+\[/m.test(md)
    if (hasModules && hasDays) return 0.95
    if (hasDays) return 0.6
    return 0
  },

  parse(md) {
    const lines = md.split('\n')
    const sections: PlanSection[] = []
    const introLines: string[] = []
    let title = 'План'
    let seenModule = false

    let currentModule: PlanSection | null = null
    let currentWeek: PlanSection | null = null
    let currentExtra: PlanSection | null = null
    let hasSchedule = false

    for (const line of lines) {
      if (!seenModule) {
        const h1 = line.match(/^#\s+(.+)$/)
        if (h1) title = h1[1].trim()
      }

      const moduleMatch = line.match(MODULE_RE)
      if (moduleMatch) {
        seenModule = true
        const id = moduleMatch[1]
        currentModule = {
          id: `m${id}`,
          title: moduleMatch[2].trim(),
          level: 2,
          badge: id,
          items: [],
          children: [],
          body: '',
        }
        currentWeek = null
        currentExtra = null
        sections.push(currentModule)
        continue
      }

      const h2Match = line.match(H2_RE)
      if (h2Match && seenModule) {
        currentModule = null
        currentWeek = null
        currentExtra = {
          id: `extra-${sections.length}`,
          title: h2Match[1].trim(),
          level: 2,
          items: [],
          children: [],
          body: '',
        }
        sections.push(currentExtra)
        continue
      }

      if (!seenModule) {
        introLines.push(line)
        continue
      }

      if (currentModule) currentModule.body += line + '\n'
      else if (currentExtra) currentExtra.body += line + '\n'

      const weekMatch = line.match(WEEK_RE)
      if (weekMatch && currentModule) {
        const isRange = /–|—|-/.test(weekMatch[1])
        const label = `Недел${isRange ? 'и' : 'я'} ${weekMatch[1].trim()} — ${weekMatch[2].trim()}`
        currentWeek = {
          id: `${currentModule.id}-w${weekMatch[1].trim()}`,
          title: label,
          level: 3,
          items: [],
          children: [],
        }
        currentModule.children.push(currentWeek)
        continue
      }

      const dayMatch = line.match(DAY_RE)
      if (dayMatch && currentModule) {
        const item = dayItem(dayMatch[1], dayMatch[2], dayMatch[3], line)
        if (item.dayNumbers.length) hasSchedule = true
        if (currentWeek) currentWeek.items.push(item)
        else currentModule.items.push(item)
      }
    }

    // Тело оставляем только у секций без структурированных пунктов (напр. М12, extra).
    for (const s of sections) {
      const structured = s.items.length + s.children.length
      s.body = structured === 0 ? (s.body ?? '').trim() : undefined
    }

    return {
      title,
      format: 'devops',
      intro: introLines.join('\n').trim() || undefined,
      sections,
      hasSchedule,
    }
  },
}
