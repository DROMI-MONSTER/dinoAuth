import { useEffect, useId, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { gsap, registerLandingGsap, useGSAP } from '../motion/gsap'
import { usePrefersReducedMotion } from '../motion/useReducedMotion'
import {
  DEMO_STAGES,
  LAST_STAGE_INDEX,
  STAGE_COUNT,
  type DemoStage,
} from './oidcDemoData'
import { DEMO_TIMELINE_DURATION, STAGE_START_TIMES } from './oidcFlowTimeline'
import { OidcFlowRail } from './OidcFlowRail'
import { OidcFlowScene } from './OidcFlowScene'
import type { FlowScreenActions } from './OidcFlowScreens'
import './OidcFlowDemo.css'

type DemoMode = 'auto' | 'manual'
type DemoStatus = 'playing' | 'paused' | 'complete' | 'manual'

interface DemoApi {
  selectStage: (index: number) => void
  stepBy: (delta: number) => void
  togglePlayback: () => void
  replay: () => void
  takeover: () => void
  enterReduced: () => void
}

const STATUS_LABELS: Record<DemoStatus, string> = {
  playing: 'Auto-playing',
  paused: 'Paused',
  complete: 'Complete',
  manual: 'Manual',
}

function FlowWire({ stage }: { stage: DemoStage }) {
  const { wire } = stage
  return (
    <div className="flow-wire" data-stage={stage.id}>
      <div className="flow-wire__head">
        <span className="flow-wire__eyebrow">On the wire</span>
        <span className="flow-wire__endpoint">
          <span className="flow-wire__method" data-method={wire.method}>
            {wire.method}
          </span>
          <code className="flow-wire__path" title={wire.path}>
            {wire.path}
          </code>
        </span>
        <span className="flow-wire__outcome" data-tone={wire.tone}>
          {wire.outcome}
        </span>
      </div>
      <div className="flow-wire__body">
        <dl className="flow-wire__rows">
          {wire.rows.map((row) => (
            <div className="flow-wire__row" key={row.key}>
              <dt>{row.key}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="flow-wire__note">{wire.note}</p>
      </div>
    </div>
  )
}

export function OidcFlowDemo() {
  const rawId = useId()
  const idBase = `flow-${rawId.replace(/[^a-zA-Z0-9_-]/g, '') || 'demo'}`
  const reducedMotion = usePrefersReducedMotion()
  const initialStage = reducedMotion ? LAST_STAGE_INDEX : 0

  const [stageIndex, setStageIndex] = useState(initialStage)
  const [mode, setMode] = useState<DemoMode>(reducedMotion ? 'manual' : 'auto')
  const [playing, setPlaying] = useState(false)
  const [complete, setComplete] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<DemoApi | null>(null)
  const stageRef = useRef(initialStage)
  const modeRef = useRef<DemoMode>(reducedMotion ? 'manual' : 'auto')
  const playingRef = useRef(false)
  const completeRef = useRef(false)
  const reducedRef = useRef(reducedMotion)
  const autoStartedRef = useRef(false)
  const visibilityPausedRef = useRef(false)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      registerLandingGsap()

      const clientFrame = gsap.utils.toArray<HTMLElement>('.flow-frame--client', root)[0]
      const idpFrame = gsap.utils.toArray<HTMLElement>('.flow-frame--idp', root)[0]
      const barFill = gsap.utils.toArray<HTMLElement>('.flow-rail__bar-fill', root)[0]
      const pulses = gsap.utils.toArray<SVGGElement>('.flow-pulse', root)

      const setModeValue = (next: DemoMode) => {
        modeRef.current = next
        setMode(next)
      }
      const setPlayingValue = (next: boolean) => {
        playingRef.current = next
        setPlaying(next)
      }
      const setCompleteValue = (next: boolean) => {
        completeRef.current = next
        setComplete(next)
      }

      const focusStage = (next: number, animate: boolean) => {
        const clamped = Math.max(0, Math.min(LAST_STAGE_INDEX, next))
        stageRef.current = clamped
        setStageIndex(clamped)

        const active = DEMO_STAGES[clamped].active
        const emphasis =
          active === 'client'
            ? { client: 1, idp: 0.5 }
            : active === 'idp'
              ? { client: 0.5, idp: 1 }
              : { client: 1, idp: 1 }
        const duration = animate && !reducedRef.current ? 0.5 : 0

        gsap.to(clientFrame, {
          autoAlpha: emphasis.client,
          scale: emphasis.client === 1 ? 1 : 0.985,
          duration,
          ease: 'power3.out',
          overwrite: 'auto',
        })
        gsap.to(idpFrame, {
          autoAlpha: emphasis.idp,
          scale: emphasis.idp === 1 ? 1 : 0.985,
          duration,
          ease: 'power3.out',
          overwrite: 'auto',
        })
      }

      const setBar = (value: number, animate: boolean) => {
        gsap.to(barFill, {
          scaleX: value,
          duration: animate && !reducedRef.current ? 0.45 : 0,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      }

      const hidePulses = () => {
        gsap.set(pulses, { autoAlpha: 0 })
      }

      /*
       * One paused master timeline drives automatic playback. Named labels
       * mark each stage and every tween is placed relative to those labels.
       */
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.inOut' },
        onComplete: () => {
          setPlayingValue(false)
          setCompleteValue(true)
          focusStage(LAST_STAGE_INDEX, true)
          setBar(1, true)
        },
      })

      DEMO_STAGES.forEach((stage, index) => {
        tl.addLabel(stage.id, STAGE_START_TIMES[stage.id])
        tl.call(() => focusStage(index, true), [], stage.id)
      })

      tl.fromTo(
        barFill,
        { scaleX: 0 },
        { scaleX: 1, duration: DEMO_TIMELINE_DURATION, ease: 'none' },
        0,
      )

      const pulse = (
        target: SVGGElement,
        fromX: number,
        toX: number,
        at: string,
        duration: number,
      ) => {
        tl.fromTo(
          target,
          { x: fromX },
          { x: toX, duration, ease: 'power2.inOut', immediateRender: false },
          at,
        )
          .fromTo(
            target,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.14, ease: 'power1.out', immediateRender: false },
            at,
          )
          .to(
            target,
            { autoAlpha: 0, duration: 0.16, ease: 'power1.in' },
            `${at}+=${duration - 0.16}`,
          )
      }

      const requestBrowser = gsap.utils.toArray<SVGGElement>('.flow-pulse--req-browser', root)[0]
      const responseBrowser = gsap.utils.toArray<SVGGElement>('.flow-pulse--res-browser', root)[0]
      const requestBackchannel = gsap.utils.toArray<SVGGElement>('.flow-pulse--req-backchannel', root)[0]
      const responseBackchannel = gsap.utils.toArray<SVGGElement>('.flow-pulse--res-backchannel', root)[0]

      pulse(requestBrowser, -6, 92, 'request+=0.55', 1.15)
      pulse(responseBrowser, 94, -6, 'code+=0.45', 1.15)
      pulse(requestBackchannel, -6, 92, 'exchange+=0.45', 1.05)
      pulse(responseBackchannel, 94, -6, 'exchange+=1.9', 1.05)

      hidePulses()

      const startAuto = () => {
        autoStartedRef.current = true
        visibilityPausedRef.current = false
        setModeValue('auto')
        setCompleteValue(false)
        setPlayingValue(true)
        focusStage(0, true)
        hidePulses()
        tl.restart()
        tl.play()
      }

      const pauseByUser = () => {
        tl.pause()
        hidePulses()
        visibilityPausedRef.current = false
        setPlayingValue(false)
      }

      const resumeByUser = () => {
        visibilityPausedRef.current = false
        setPlayingValue(true)
        tl.play()
      }

      const goManual = (next: number, animate: boolean) => {
        const clamped = Math.max(0, Math.min(LAST_STAGE_INDEX, next))
        tl.pause()
        hidePulses()
        visibilityPausedRef.current = false
        setModeValue('manual')
        setCompleteValue(false)
        setPlayingValue(false)
        focusStage(clamped, animate)
        setBar((clamped + 1) / STAGE_COUNT, animate)
      }

      const takeover = () => {
        if (modeRef.current === 'manual') return
        tl.pause()
        hidePulses()
        visibilityPausedRef.current = false
        setModeValue('manual')
        setCompleteValue(false)
        setPlayingValue(false)
        setBar((stageRef.current + 1) / STAGE_COUNT, true)
      }

      const togglePlayback = () => {
        if (modeRef.current === 'manual') {
          startAuto()
          return
        }
        if (playingRef.current) {
          pauseByUser()
          return
        }
        if (!completeRef.current && tl.time() > 0.01) {
          resumeByUser()
          return
        }
        startAuto()
      }

      const enterReduced = () => {
        tl.pause()
        hidePulses()
        visibilityPausedRef.current = false
        setModeValue('manual')
        setCompleteValue(false)
        setPlayingValue(false)
        focusStage(LAST_STAGE_INDEX, false)
        setBar(1, false)
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? false
          if (visible) {
            if (
              modeRef.current === 'auto' &&
              !autoStartedRef.current &&
              !reducedRef.current
            ) {
              autoStartedRef.current = true
              if (!completeRef.current && !playingRef.current) {
                setPlayingValue(true)
                tl.restart()
                tl.play()
              }
            } else if (
              modeRef.current === 'auto' &&
              visibilityPausedRef.current &&
              !completeRef.current
            ) {
              visibilityPausedRef.current = false
              setPlayingValue(true)
              tl.play()
            }
          } else if (playingRef.current) {
            tl.pause()
            setPlayingValue(false)
            visibilityPausedRef.current = true
          }
        },
        { threshold: 0.18 },
      )
      observer.observe(root)

      apiRef.current = {
        selectStage: (index) => goManual(index, true),
        stepBy: (delta) => goManual(stageRef.current + delta, true),
        togglePlayback,
        replay: startAuto,
        takeover,
        enterReduced,
      }

      focusStage(stageRef.current, false)
      setBar(reducedRef.current ? 1 : 0, false)

      return () => {
        observer.disconnect()
        apiRef.current = null
      }
    },
    { scope: rootRef },
  )

  // Animate the newly mounted screen stack whenever the active stage changes.
  useGSAP(
    () => {
      if (reducedRef.current || !rootRef.current) return
      const screens = gsap.utils.toArray<HTMLElement>('.flow-screen', rootRef.current)
      if (!screens.length) return
      gsap.fromTo(
        screens,
        { autoAlpha: 0, y: 8 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'opacity,visibility,transform',
        },
      )
    },
    { scope: rootRef, dependencies: [stageIndex], revertOnUpdate: true },
  )

  useEffect(() => {
    reducedRef.current = reducedMotion
    if (reducedMotion) apiRef.current?.enterReduced()
  }, [reducedMotion])

  const stage = DEMO_STAGES[stageIndex]
  const status: DemoStatus = playing
    ? 'playing'
    : mode === 'manual'
      ? 'manual'
      : complete
        ? 'complete'
        : 'paused'

  const toggleLabel = playing ? 'Pause' : mode === 'auto' && !complete ? 'Resume' : 'Auto-play'
  const toggleAriaLabel = playing
    ? 'Pause automatic walkthrough'
    : mode === 'auto' && !complete
      ? 'Resume automatic walkthrough'
      : 'Play automatic walkthrough from the start'

  const actions: FlowScreenActions = {
    onTakeover: () => apiRef.current?.takeover(),
    onContinue: () => apiRef.current?.selectStage(1),
    onAuthenticated: () => apiRef.current?.selectStage(2),
    onApprove: () => apiRef.current?.selectStage(3),
  }

  const tabId = `${idBase}-tab-${stage.id}`
  const panelId = `${idBase}-panel`

  return (
    <div className="flow-demo" ref={rootRef} aria-labelledby={`${idBase}-title`}>
      <header className="flow-demo__bar">
        <div className="flow-demo__heading">
          <p className="flow-demo__eyebrow">
            <span className="flow-demo__state-dot" data-state={status} aria-hidden="true" />
            Interactive protocol simulation
          </p>
          <h3 className="flow-demo__title" id={`${idBase}-title`}>
            Authorization Code + PKCE
          </h3>
        </div>

        <div className="flow-demo__controls">
          <span className="flow-demo__mode" data-state={status}>
            <i aria-hidden="true" />
            {STATUS_LABELS[status]}
          </span>
          <div className="flow-demo__buttons">
            <button
              type="button"
              className="flow-btn flow-btn--icon"
              aria-label="Previous stage"
              disabled={stageIndex === 0}
              onClick={() => apiRef.current?.stepBy(-1)}
            >
              <ChevronLeft size={16} strokeWidth={2.1} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="flow-btn flow-btn--primary"
              aria-label={toggleAriaLabel}
              onClick={() => apiRef.current?.togglePlayback()}
            >
              {playing ? (
                <Pause size={14} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Play size={14} strokeWidth={2.2} aria-hidden="true" />
              )}
              <span>{toggleLabel}</span>
            </button>
            <button
              type="button"
              className="flow-btn flow-btn--replay"
              aria-label="Replay walkthrough from the start"
              onClick={() => apiRef.current?.replay()}
            >
              <RotateCcw size={14} strokeWidth={2.1} aria-hidden="true" />
              <span className="flow-btn__label">Replay</span>
            </button>
            <button
              type="button"
              className="flow-btn flow-btn--icon"
              aria-label="Next stage"
              disabled={stageIndex === LAST_STAGE_INDEX}
              onClick={() => apiRef.current?.stepBy(1)}
            >
              <ChevronRight size={16} strokeWidth={2.1} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <OidcFlowRail
        idBase={idBase}
        stages={DEMO_STAGES}
        activeIndex={stageIndex}
        onSelect={(index) => apiRef.current?.selectStage(index)}
      />

      <div
        className="flow-demo__panel"
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId}
      >
        <OidcFlowScene stage={stage} actions={actions} />
        <FlowWire stage={stage} />
      </div>

      <footer className="flow-demo__foot">
        <span>
          <strong>Tip:</strong> choose any stage or interact with a frame to take manual control.
        </span>
        <span>Illustrative only · no network requests, cookies or storage</span>
      </footer>

      <p className="sr-only" role="status" aria-live="polite">
        Step {stage.index} of {STAGE_COUNT}: {stage.title}. {stage.summary}
      </p>
    </div>
  )
}
