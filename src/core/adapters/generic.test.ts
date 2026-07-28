import { describe, it, expect } from 'vitest'
import { genericAdapter } from './generic'
import { rawAdapter } from './raw'
import { parseAny } from './index'
import { flattenItems } from '../model'

const CHECKLIST = `# Onboarding

## Setup
- [x] Install Node.js
- [ ] Clone the repo
- [ ] Run tests

## Deploy
- [ ] Configure CI
- [x] Write README
`

const PLAIN = `# Notes

Just some prose, no checkboxes here.

## Section
Some text.
`

describe('genericAdapter', () => {
  it('срабатывает только при наличии чекбоксов', () => {
    expect(genericAdapter.detect(CHECKLIST)).toBeGreaterThan(0)
    expect(genericAdapter.detect(PLAIN)).toBe(0)
  })

  it('реестр выбирает generic для чеклиста и raw для обычного текста', () => {
    expect(parseAny(CHECKLIST).format).toBe('generic')
    expect(parseAny(PLAIN).format).toBe('raw')
  })

  it('строит секции из заголовков и пункты из чекбоксов', () => {
    const plan = genericAdapter.parse(CHECKLIST)
    expect(plan.title).toBe('Onboarding')
    expect(plan.hasSchedule).toBe(false)
    const setup = plan.sections.find((s) => s.title === 'Setup')!
    expect(setup.items.map((i) => i.title)).toEqual([
      'Install Node.js',
      'Clone the repo',
      'Run tests',
    ])
    expect(setup.items.every((i) => i.trackable && i.type === 'task')).toBe(true)
  })

  it('переносит состояние `- [x]` в checked', () => {
    const items = flattenItems(genericAdapter.parse(CHECKLIST))
    expect(items.find((i) => i.title === 'Install Node.js')!.checked).toBe(true)
    expect(items.find((i) => i.title === 'Clone the repo')!.checked).toBe(false)
    expect(items.filter((i) => i.checked).length).toBe(2)
  })

  it('id пунктов стабильны между разборами', () => {
    const a = flattenItems(genericAdapter.parse(CHECKLIST)).map((i) => i.id)
    const b = flattenItems(genericAdapter.parse(CHECKLIST)).map((i) => i.id)
    expect(a).toEqual(b)
  })

  it('raw.detect всегда ниже generic при чекбоксах', () => {
    expect(rawAdapter.detect(CHECKLIST)).toBeLessThan(genericAdapter.detect(CHECKLIST))
  })
})
