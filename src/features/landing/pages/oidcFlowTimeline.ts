import { DEMO_STAGES, type StageId } from './oidcDemoData'

/**
 * Master timeline layout for automatic playback. Each stage starts on a named
 * label; GSAP positions every pulse and callback against these times instead
 * of chaining delays.
 */
export const STAGE_START_TIMES: Record<StageId, number> = (() => {
  const starts = {} as Record<StageId, number>
  let cursor = 0
  for (const stage of DEMO_STAGES) {
    starts[stage.id] = cursor
    cursor += stage.duration
  }
  return starts
})()

export const DEMO_TIMELINE_DURATION = DEMO_STAGES.reduce((total, stage) => total + stage.duration, 0)
