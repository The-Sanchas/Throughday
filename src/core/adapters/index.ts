import type { NormalizedPlan } from '../model'
import type { PlanAdapter } from './types'
import { devopsAdapter } from './devops'
import { genericAdapter } from './generic'
import { rawAdapter } from './raw'

// Порядок не важен — выбор по максимальной уверенности detect().
export const ADAPTERS: PlanAdapter[] = [devopsAdapter, genericAdapter, rawAdapter]

/** Разобрать markdown лучшим подходящим адаптером. */
export function parseAny(md: string): NormalizedPlan {
  let best: PlanAdapter = rawAdapter
  let bestScore = -1
  for (const a of ADAPTERS) {
    const score = a.detect(md)
    if (score > bestScore) {
      bestScore = score
      best = a
    }
  }
  return best.parse(md)
}

export type { PlanAdapter }
