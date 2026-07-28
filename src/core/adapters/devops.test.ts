import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { devopsAdapter } from './devops'
import { parseAny } from './index'
import { flattenItems } from '../model'

// Читаем образец из репозитория (герметично — работает и в CI).
const PLAN_PATH = fileURLToPath(new URL('../../../examples/devops-daily-plan.md', import.meta.url))
const md = readFileSync(PLAN_PATH, 'utf-8')
const plan = devopsAdapter.parse(md)
const items = flattenItems(plan)

describe('devopsAdapter → нормализованная модель', () => {
  it('реестр выбирает devops для этого файла', () => {
    expect(devopsAdapter.detect(md)).toBeGreaterThan(0.9)
    expect(parseAny(md).format).toBe('devops')
  })

  it('верхние секции = модули 0–12', () => {
    const badges = plan.sections.map((s) => s.badge).filter(Boolean)
    expect(badges).toContain('0')
    expect(badges).toContain('12')
  })

  it('есть расписание', () => {
    expect(plan.hasSchedule).toBe(true)
  })

  it('день Д6 разобран', () => {
    const d6 = items.find((i) => i.id === 'Д6')
    expect(d6).toBeDefined()
    expect(d6!.type).toBe('theory')
    expect(d6!.dayNumbers).toEqual([6])
    expect(d6!.label).toBe('Д6')
    expect(d6!.sources.length).toBeGreaterThanOrEqual(2)
  })

  it('диапазон Д41–43 развёрнут', () => {
    const d = items.find((i) => i.id === 'Д41–43')
    expect(d?.dayNumbers).toEqual([41, 42, 43])
  })

  it('все 4 типа дней распознаны', () => {
    const types = new Set(items.map((i) => i.type))
    expect(types).toEqual(new Set(['theory', 'practice', 'mixed', 'buffer']))
  })

  it('дни привязаны к неделям (вложенные секции)', () => {
    const linux = plan.sections.find((s) => s.title.startsWith('Linux'))!
    expect(linux.children.length).toBeGreaterThan(5)
  })

  it('модуль 12 без дней сохраняет body', () => {
    const m12 = plan.sections.find((s) => s.badge === '12')!
    expect(m12.items.length + m12.children.length).toBe(0)
    expect(m12.body).toContain('Пн')
  })

  it('финальная секция «Как жить» захвачена как секция с body', () => {
    const s = plan.sections.find((x) => x.title.includes('Как жить'))
    expect(s?.body).toContain('Ритм важнее')
  })

  it('вступление сохранено', () => {
    expect(plan.intro).toContain('[Т]')
    expect(plan.title).toContain('Поурочный план')
  })
})
