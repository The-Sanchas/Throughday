import type { PlanAdapter } from './types'

/** Фолбэк: не структурируем, просто отдаём markdown на рендер. */
export const rawAdapter: PlanAdapter = {
  name: 'raw',
  detect: () => 0.01,
  parse: (md) => {
    const h1 = md.match(/^#\s+(.+)$/m)
    return {
      title: h1 ? h1[1].trim() : 'Документ',
      format: 'raw',
      sections: [],
      hasSchedule: false,
      rawMarkdown: md,
    }
  },
}
