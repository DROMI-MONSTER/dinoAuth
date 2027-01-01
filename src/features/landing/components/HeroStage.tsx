import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { ArrowRight, BookOpen, Check } from 'lucide-react'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'
import './HeroStage.css'

const ACTIVITY = [
  { id: 'request', label: 'Authorization request', detail: 'GET /oauth/authorize', result: '302' },
  { id: 'code', label: 'Authorization code', detail: 'PKCE S256 · single use', result: 'issued' },
  { id: 'exchange', label: 'Token exchange', detail: 'POST /oauth/token', result: '200' },
] as const

const FLOW_STEPS = ['Client App', 'DinoAuth', 'Auth Code', 'Tokens'] as const

const CONNECTION = [
  { id: 'received', label: 'Request received' },
  { id: 'completed', label: 'Authentication completed' },
  { id: 'connected', label: 'Client connected' },
] as const

const REQUEST_PATH = 'M 92 166 C 92 214 195 202 195 244'
const EXCHANGE_PATH = 'M 360 400 C 388 400 392 400 424 400'
// ViewBox x of the four flow dots, measured from .hv-flow__nodes.
const RAIL_POINTS = [4.23, 86.38, 168.53, 250.68] as const
const RAIL_PATH = `M ${RAIL_POINTS[0]} 11 H ${RAIL_POINTS[3]}`
// Each leg draws only after the previous node has lit, so the rail reads dot → line → dot.
const RAIL_LEGS = [
  { start: 0.45, end: 1.15, from: 0, to: 1 / 3 },
  { start: 1.35, end: 2.18, from: 1 / 3, to: 2 / 3 },
  { start: 2.4, end: 3.15, from: 2 / 3, to: 1 },
] as const

export function HeroStage() {
  const root = useRef<HTMLElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const inViewRef = useRef(true)
  const syncRef = useRef<() => void>(() => {})

  // Center the release badge over the first headline line ("One identity.").
  useEffect(() => {
    const copy = copyRef.current
    const firstLine = copy?.querySelector<HTMLElement>('.hv-title__line > span')
    if (!copy || !firstLine) return
    let active = true
    const sync = () => {
      if (active) copy.style.setProperty('--hv-first-line-w', `${firstLine.getBoundingClientRect().width}px`)
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(firstLine)
    document.fonts?.ready.then(sync)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [])

  useGSAP(
    () => {
      const el = root.current
      if (!el) return
      gsap.registerPlugin(MotionPathPlugin)
      const q = gsap.utils.selector(el)

      const setClass = (selectors: string, className: string, add: boolean) => {
        q(selectors).forEach((node) => node.classList.toggle(className, add))
      }
      const setSteps = (count: number) => {
        q('.hv-progress__seg').forEach((node, index) => node.classList.toggle('is-on', index < count))
        q('.hv-flow__node').forEach((node, index) => node.classList.toggle('is-on', index < count))
      }

      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(q('.hv-travel, .hv-mobile-pulse'), { autoAlpha: 0 })
        gsap.set(q('.hv-flow__fill'), { strokeDashoffset: 0, strokeDasharray: 100 })
        gsap.set(q('.hv-state--request, .hv-event__dot--idle'), { autoAlpha: 0 })
        gsap.set(q('.hv-state--authenticated, .hv-event__dot--done, .hv-issued'), { autoAlpha: 1 })
        gsap.set(q('.hv-connection__item'), { opacity: 1 })
        setSteps(4)
        setClass('.hv-client', 'hv-client--done', true)
        setClass('.hv-tokens', 'hv-tokens--issued', true)
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(q('.hv-state--authenticated, .hv-issued'), { autoAlpha: 0 })
        gsap.set(q('.hv-travel, .hv-mobile-pulse'), { autoAlpha: 0 })
        gsap.set(q('.hv-event__dot--done'), { autoAlpha: 0 })
        gsap.set(q('.hv-event__dot--idle'), { autoAlpha: 1 })
        gsap.set(q('.hv-flow__fill'), { strokeDasharray: 100, strokeDashoffset: 100 })
        gsap.set(q('.hv-connection__item'), { opacity: 0.62 })
        setSteps(0)

        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
        intro
          .from(q('.hv-badge'), { autoAlpha: 0, y: 8, duration: 0.4 }, 0)
          .from(q('.hv-title__line > span'), { yPercent: 108, duration: 0.78, stagger: 0.09 }, 0.08)
          .from(q('.hv-description'), { autoAlpha: 0, y: 10, duration: 0.5 }, 0.34)
          .from(q('.hv-actions'), { autoAlpha: 0, y: 10, duration: 0.5 }, 0.44)
          .from(q('.hv-topbar'), { autoAlpha: 0, duration: 0.45 }, 0.14)
          .from(q('.hv-idp'), { autoAlpha: 0, y: 16, scale: 0.985, duration: 0.68 }, 0.16)
          .from(q('.hv-client'), { autoAlpha: 0, y: 12, scale: 0.98, duration: 0.58 }, 0.28)
          .from(q('.hv-rail'), { autoAlpha: 0, y: 10, duration: 0.5 }, 0.42)
          .from(q('.hv-tokens'), { autoAlpha: 0, y: 10, duration: 0.5 }, 0.5)
          .from(q('.hv-event'), { autoAlpha: 0, x: -6, duration: 0.34, stagger: 0.06 }, 0.52)

        const loop = gsap.timeline({ repeat: -1, repeatDelay: 0.45, paused: true })
        const byClass = <T extends Element>(selector: string) =>
          gsap.utils.toArray<T>(selector, el)[0]
        const requestPath = byClass<SVGPathElement>('.hv-wire--request')
        const exchangePath = byClass<SVGPathElement>('.hv-wire--exchange')
        const railPath = byClass<SVGPathElement>('.hv-flow__path')
        const railFills = gsap.utils.toArray<SVGPathElement>('.hv-flow__fill', el)
        const requestDot = byClass<SVGCircleElement>('.hv-travel--request')
        const exchangeDot = byClass<SVGCircleElement>('.hv-travel--exchange')
        const railDot = byClass<SVGCircleElement>('.hv-travel--rail')

        const reset = () => {
          gsap.set(q('.hv-state--request'), { autoAlpha: 1 })
          gsap.set(q('.hv-state--authenticated, .hv-issued'), { autoAlpha: 0 })
          gsap.set(q('.hv-event__dot--done'), { autoAlpha: 0 })
          gsap.set(q('.hv-event__dot--idle'), { autoAlpha: 1 })
          gsap.set(q('.hv-token-row'), { opacity: 0.72 })
          gsap.set(q('.hv-connection__item'), { opacity: 0.62 })
          gsap.set(q('.hv-travel, .hv-mobile-pulse'), { autoAlpha: 0 })
          gsap.set(railFills, { strokeDashoffset: 100 })
          setSteps(0)
          setClass('.hv-client', 'hv-client--active', false)
          setClass('.hv-client', 'hv-client--done', false)
          setClass('.hv-tokens', 'hv-tokens--issued', false)
        }

        // Traveling dot: fade in, follow the SVG path to completion, then fade out.
        const travel = (
          dot: SVGCircleElement,
          path: SVGPathElement,
          start: number,
          duration: number,
          ease: string,
        ) => {
          loop.fromTo(
            dot,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.12, immediateRender: false },
            start,
          )
          loop.to(
            dot,
            {
              motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
              duration,
              ease,
              immediateRender: false,
            },
            start,
          )
          loop.to(dot, { autoAlpha: 0, duration: 0.14 }, start + duration)
        }

        loop
          .call(reset)
          // 1. Client App initiates an authorization request.
          .call(() => {
            setClass('.hv-client', 'hv-client--active', true)
            setSteps(1)
          }, undefined, 0.15)
          .call(() => gsap.to(q('.hv-connection__item')[0], { opacity: 1, duration: 0.24 }), undefined, 0.95)
          .to(q('.hv-event__dot--idle')[0], { autoAlpha: 0, duration: 0.14 }, 1.02)
          .to(q('.hv-event__dot--done')[0], { autoAlpha: 1, duration: 0.2 }, 1.04)
          .call(() => setSteps(2), undefined, 1.15)
          .call(() => gsap.to(q('.hv-connection__item')[1], { opacity: 1, duration: 0.24 }), undefined, 2.05)
          // 2. DinoAuth authenticates and issues a code.
          .to(q('.hv-event__dot--idle')[1], { autoAlpha: 0, duration: 0.14 }, 2.12)
          .to(q('.hv-event__dot--done')[1], { autoAlpha: 1, duration: 0.2 }, 2.15)
          .call(() => setSteps(3), undefined, 2.18)
          // 3. Token exchange; only now does the token panel light up.
          .to(q('.hv-event__dot--idle')[2], { autoAlpha: 0, duration: 0.14 }, 3.05)
          .to(q('.hv-event__dot--done')[2], { autoAlpha: 1, duration: 0.2 }, 3.08)
          .call(() => setSteps(4), undefined, 3.15)
          .call(() => setClass('.hv-tokens', 'hv-tokens--issued', true), undefined, 3.35)
          .to(q('.hv-token-row'), { opacity: 1, duration: 0.32, stagger: 0.14 }, 3.35)
          .to(q('.hv-issued'), { autoAlpha: 1, duration: 0.28 }, 3.65)
          // 4. Client displays the authenticated state.
          .to(q('.hv-state--request'), { autoAlpha: 0, duration: 0.18 }, 3.9)
          .to(q('.hv-state--authenticated'), { autoAlpha: 1, duration: 0.24 }, 3.96)
          .call(() => {
            setClass('.hv-client', 'hv-client--active', false)
            setClass('.hv-client', 'hv-client--done', true)
            gsap.to(q('.hv-connection__item')[2], { opacity: 1, duration: 0.24 })
          }, undefined, 3.98)
          // Hold the completed state, then ease everything back for a seamless cycle.
          .call(() => {
            setClass('.hv-client', 'hv-client--done', false)
            setClass('.hv-tokens', 'hv-tokens--issued', false)
            setSteps(0)
            gsap.to(q('.hv-connection__item, .hv-token-row'), {
              opacity: 0.62,
              duration: 0.55,
              ease: 'power2.inOut',
            })
            gsap.to(railFills, {
              strokeDashoffset: 100,
              duration: 0.55,
              ease: 'power2.inOut',
            })
          }, undefined, 9.1)
          .to(
            q('.hv-state--authenticated, .hv-issued, .hv-event__dot--done'),
            { opacity: 0, duration: 0.55, ease: 'power2.inOut' },
            9.15,
          )
          .to(q('.hv-state--request, .hv-event__dot--idle'), { autoAlpha: 1, duration: 0.4 }, 9.25)

        // Traveling pulses, each fading only after reaching its destination.
        travel(requestDot, requestPath, 0.2, 0.95, 'power1.inOut')
        travel(exchangeDot, exchangePath, 3.0, 0.5, 'power1.inOut')

        // Rail: light the current node, draw the line to the next node with the
        // pulse riding it, then light that node — one leg at a time.
        loop.fromTo(
          railDot,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.1, immediateRender: false },
          RAIL_LEGS[0].start - 0.05,
        )
        RAIL_LEGS.forEach((leg, index) => {
          const duration = leg.end - leg.start
          loop.to(
            railFills[index],
            { strokeDashoffset: 0, duration, ease: 'none', immediateRender: false },
            leg.start,
          )
          loop.to(
            railDot,
            {
              motionPath: {
                path: railPath,
                align: railPath,
                alignOrigin: [0.5, 0.5],
                start: leg.from,
                end: leg.to,
              },
              duration,
              ease: 'none',
              immediateRender: false,
            },
            leg.start,
          )
        })
        loop.to(railDot, { autoAlpha: 0, duration: 0.14 }, RAIL_LEGS[2].end)

        const sync = () => {
          if (inViewRef.current && !document.hidden) loop.play()
          else loop.pause()
        }
        syncRef.current = sync

        const onVisibility = () => sync()
        document.addEventListener('visibilitychange', onVisibility)

        const observer = new IntersectionObserver(
          (entries) => {
            inViewRef.current = entries[0]?.isIntersecting ?? true
            sync()
          },
          { threshold: 0.12 },
        )
        if (el) observer.observe(el)

        intro.call(sync)

        return () => {
          document.removeEventListener('visibilitychange', onVisibility)
          observer.disconnect()
          syncRef.current = () => {}
        }
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section className="hero-stage" aria-labelledby="hero-title" ref={root}>
      <div className="hero-stage__grid" aria-hidden="true" />

      <div className="hero-stage__inner">
        <div className="hero-stage__copy" ref={copyRef}>
          <div className="hv-badge-row">
            <p className="hv-badge">
              <span className="hv-badge__dot" aria-hidden="true" />
              v1.0 is live
            </p>
          </div>

          <h1 className="hv-title" id="hero-title">
            <span className="hv-title__line">
              <span>
                One <span className="hv-title__green">identity</span>.
              </span>
            </span>{' '}
            <span className="hv-title__line">
              <span className="hv-title__accent">Every application.</span>
            </span>
          </h1>

          <p className="hv-description">
            <span>Authentication infrastructure for developers.</span>
            <span>Securely connect your applications with DinoAuth.</span>
          </p>

          <div className="hv-actions">
            <Link className="button button--primary" to="/sign-up">
              Get Started
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="button button--secondary" to="/docs">
              <BookOpen size={16} aria-hidden="true" />
              Documentation
            </Link>
          </div>
        </div>

        <div
          className="hv-stage"
          role="group"
          aria-label="Animated DinoAuth OIDC flow: a client application requests authorization, DinoAuth issues an authorization code, exchanges it for an ID token and access token, and the client connects. Illustrative simulation only."
        >
          <div className="hv-topbar">
            <span className="hv-topbar__meta">OIDC · AUTHORIZATION CODE</span>
            <div className="hv-connection" aria-hidden="true">
              {CONNECTION.map((item) => (
                <span className="hv-connection__item" key={item.id}>
                  <i className="hv-connection__dot" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          {/* Desktop connection paths with traveling signal dots. */}
          <svg className="hv-wires" viewBox="0 0 660 460" preserveAspectRatio="none" aria-hidden="true">
            <path className="hv-wire" d={REQUEST_PATH} pathLength={1} />
            <path className="hv-wire hv-wire--request" d={REQUEST_PATH} pathLength={1} />
            <path className="hv-wire" d={EXCHANGE_PATH} pathLength={1} />
            <path className="hv-wire hv-wire--exchange" d={EXCHANGE_PATH} pathLength={1} />
            <circle className="hv-travel hv-travel--request" r="3.4" cx="0" cy="0" />
            <circle className="hv-travel hv-travel--exchange" r="3.4" cx="0" cy="0" />
          </svg>

          {/* Client application */}
          <div className="hv-panel hv-client">
            <div className="hv-client__chrome">
              <span className="hv-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="hv-client__host">app.acme.example</span>
            </div>
            <div className="hv-client__body">
              <div className="hv-panel__label">Client application</div>
              <div className="hv-client__row">
                <span className="hv-state hv-state--request">
                  <i className="hv-dot hv-dot--cobalt" />
                  Requesting
                </span>
                <span className="hv-state hv-state--authenticated">
                  <Check size={12} strokeWidth={2.4} className="hv-check" aria-hidden="true" />
                  Authenticated
                </span>
              </div>
            </div>
          </div>

          {/* Mobile connector */}
          <div className="hv-mobile-link hv-mobile-link--request" aria-hidden="true">
            <span className="hv-mobile-pulse hv-mobile-pulse--request" />
          </div>

          {/* Central identity provider */}
          <div className="hv-panel hv-idp">
            <div className="hv-idp__header">
              <span className="hv-idp__brand">
                <DinoAuthMark className="hv-idp__mark" />
                <strong>DinoAuth</strong>
              </span>
              <span className="hv-idp__tag">
                <i className="hv-dot hv-dot--citrus" aria-hidden="true" />
                OIDC PROVIDER · LIVE
              </span>
            </div>

            <div className="hv-idp__activity">
              <div className="hv-panel__label">Authentication activity</div>
              <ul className="hv-events">
                {ACTIVITY.map((event) => (
                  <li className="hv-event" key={event.id}>
                    <span className="hv-event__indicator" aria-hidden="true">
                      <i className="hv-event__dot hv-event__dot--idle" />
                      <i className="hv-event__dot hv-event__dot--done" />
                    </span>
                    <span className="hv-event__text">
                      <strong>{event.label}</strong>
                      <code>{event.detail}</code>
                    </span>
                    <span className="hv-event__result">{event.result}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hv-progress" aria-hidden="true">
              <span className="hv-progress__seg" />
              <span className="hv-progress__seg" />
              <span className="hv-progress__seg" />
              <span className="hv-progress__seg" />
            </div>
          </div>

          {/* Mobile connector */}
          <div className="hv-mobile-link hv-mobile-link--response" aria-hidden="true">
            <span className="hv-mobile-pulse hv-mobile-pulse--response" />
          </div>

          {/* Token panel */}
          <div className="hv-panel hv-tokens">
            <div className="hv-tokens__header">
              <span className="hv-panel__label">Tokens issued</span>
              <span className="hv-issued">
                <Check size={12} strokeWidth={2.4} aria-hidden="true" />
                Token issued
              </span>
            </div>
            <div className="hv-token-row">
              <strong>ID Token</strong>
              <span>JWT · RS256</span>
            </div>
            <div className="hv-token-row">
              <strong>Access Token</strong>
              <span>JWT · RS256</span>
            </div>
          </div>

          {/* Authentication flow rail */}
          <div className="hv-panel hv-rail">
            <div className="hv-panel__label">Authentication flow</div>
            <div className="hv-flow">
              <svg className="hv-flow__svg" viewBox="0 0 326 22" preserveAspectRatio="none" aria-hidden="true">
                <path className="hv-flow__path" d={RAIL_PATH} />
                {RAIL_LEGS.map((leg, index) => (
                  <path
                    className="hv-flow__fill"
                    d={`M ${RAIL_POINTS[index]} 11 H ${RAIL_POINTS[index + 1]}`}
                    pathLength={100}
                    key={leg.start}
                  />
                ))}
                <circle className="hv-travel hv-travel--rail" r="3.2" cx="0" cy="0" />
              </svg>
              <div className="hv-flow__nodes">
                {FLOW_STEPS.map((step) => (
                  <span className="hv-flow__node" key={step}>
                    <i aria-hidden="true" />
                    <span className="hv-flow__label">{step}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-stage__blend" aria-hidden="true" />
    </section>
  )
}
