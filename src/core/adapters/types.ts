import type { NormalizedPlan } from '../model'

export interface PlanAdapter {
  name: string
  /** Уверенность, что файл в этом формате: 0..1. */
  detect(md: string): number
  parse(md: string): NormalizedPlan
}
