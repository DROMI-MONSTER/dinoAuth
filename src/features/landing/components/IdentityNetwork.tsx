import { useId, useRef } from 'react'
import { gsap, registerLandingGsap, useGSAP } from '../motion/gsap'
import './IdentityNetwork.css'

type ClientId = 'web' | 'mobile' | 'desktop' | 'service'

interface NetworkClient {
  id: ClientId
  label: string
  meta: string
  x: number
  y: number
  /** Drawn from the client inward to the IdP port. */
  requestPath: string
  /** Drawn from the IdP port outward to the client. */
  responsePath: string
  chip: { x: number; y: number; width: number; label: string }
}

const CLIENTS: NetworkClient[] = [
  {
    id: 'web',
    label: 'Web app',
    meta: 'Public · PKCE',
    x: 28,
    y: 64,
    requestPath: 'M 206 118 C 252 168 258 230 286 253',
    responsePath: 'M 286 253 C 258 230 252 168 206 118',
    chip: { x: 204, y: 176, width: 80, label: 'OAuth 2.0' },
  },
  {
    id: 'mobile',
    label: 'Mobile app',
    meta: 'Public · PKCE',
    x: 554,
    y: 86,
    requestPath: 'M 554 136 C 510 172 506 228 474 253',
    responsePath: 'M 474 253 C 506 228 510 172 554 136',
    chip: { x: 489, y: 188, width: 50, label: 'OIDC' },
  },
  {
    id: 'desktop',
    label: 'Desktop app',
    meta: 'Loopback · PKCE',
    x: 28,
    y: 512,
    requestPath: 'M 206 562 C 252 506 258 420 286 371',
    responsePath: 'M 286 371 C 258 420 252 506 206 562',
    chip: { x: 207, y: 420, width: 82, label: 'PKCE S256' },
  },
  {
    id: 'service',
    label: 'Service app',
    meta: 'Confidential',
    x: 554,
    y: 512,
    requestPath: 'M 554 562 C 510 506 506 420 474 371',
    responsePath: 'M 474 371 C 506 420 510 506 554 562',
    chip: { x: 476, y: 420, width: 94, label: 'JWT · RS256' },
  },
]

const PROTOCOL_LABELS = ['OAuth 2.0', 'OIDC', 'PKCE S256', 'JWT · RS256']

function ClientGlyph({ id }: { id: ClientId }) {
  if (id === 'mobile') {
    return (
      <>
        <rect x="12.5" y="8.5" width="11" height="19" rx="2.4" />
        <path d="M16.5 24.5h3" />
      </>
    )
  }

  if (id === 'desktop') {
    return (
      <>
        <path d="M9.5 12.5h17l1.6 10.5h-20.2L9.5 12.5Z" />
        <path d="M7.5 26.5h17" />
      </>
    )
  }

  if (id === 'service') {
    return (
      <>
        <rect x="8.5" y="9" width="19" height="7" rx="2" />
        <rect x="8.5" y="20" width="19" height="7" rx="2" />
        <path d="M12.5 12.5h.01M12.5 23.5h.01" />
      </>
    )
  }

  return (
    <>
      <rect x="8" y="9" width="20" height="13.5" rx="2.2" />
      <path d="M15 27h6M18 22.5V27" />
    </>
  )
}

function ClientState({ state }: { state: 'idle' | 'active' | 'verified' }) {
  const label = state === 'idle' ? 'Ready' : state === 'active' ? 'Request' : 'Verified'
  return (
    <g className={`net-state net-state--${state}`} data-state={state}>
      {state === 'verified' ? (
        <path
          className="net-state__check"
          d="M155.1 10.8l1.9 1.9 3.3-3.7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <circle className="net-state__dot" cx="158.6" cy="10.7" r="2.1" />
      )}
      <text className="net-state__label net-mono" x="151" y="13.4" textAnchor="end">
        {label}
      </text>
    </g>
  )
}

function ClientIcon({ id }: { id: ClientId }) {
  return (
    <g className="net-node__icon">
      <rect x="12" y="14" width="36" height="36" rx="10" />
      <g className="net-node__glyph">
        <ClientGlyph id={id} />
      </g>
    </g>
  )
}

export function IdentityNetwork() {
  const root = useRef<HTMLDivElement>(null)
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const uid = `net-${rawId || 'hero'}`

  useGSAP(
    () => {
      registerLandingGsap()
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(root)
        const intro = gsap.timeline({
          paused: true,
          defaults: { ease: 'power3.out' },
        })
        const ambient = gsap.timeline({
          paused: true,
          repeat: -1,
          repeatDelay: 0.7,
          delay: 1.55,
          defaults: { ease: 'power2.inOut' },
        })

        gsap.set(q('.net-state--active, .net-state--verified, .net-pulse'), { autoAlpha: 0 })

        intro
          .from(q('.net-meta'), { autoAlpha: 0, y: 7, duration: 0.45, stagger: 0.06 }, 0)
          .from(
            q('.net-ring'),
            { autoAlpha: 0, scale: 0.9, svgOrigin: '380 312', duration: 0.9, stagger: 0.07 },
            0.04,
          )
          .from(q('.net-link'), { autoAlpha: 0, duration: 0.55, stagger: 0.06 }, 0.14)
          .from(
            q('.net-port'),
            { autoAlpha: 0, scale: 0, svgOrigin: '380 312', duration: 0.35, stagger: 0.05 },
            0.24,
          )
          .from(q('.net-hub'), { autoAlpha: 0, scale: 0.9, svgOrigin: '380 312', duration: 0.8 }, 0.12)
          .from(
            q('.net-node'),
            { autoAlpha: 0, scale: 0.92, y: 8, transformOrigin: '50% 50%', duration: 0.55, stagger: 0.08 },
            0.25,
          )
          .from(q('.net-chip'), { autoAlpha: 0, y: 6, duration: 0.4, stagger: 0.06 }, 0.5)
          .from(q('.net-legend'), { autoAlpha: 0, duration: 0.5 }, 0.72)

        const STEP = 2.35
        const FIRST = 0.1

        CLIENTS.forEach((client, index) => {
          const at = FIRST + index * STEP
          const node = `[data-node="${client.id}"]`
          const active = q(`${node} .net-state--active`)
          const idle = q(`${node} .net-state--idle`)
          const verified = q(`${node} .net-state--verified`)
          const frame = q(`${node} .net-node__frame`)
          const request = q(`.net-pulse--request[data-node="${client.id}"]`)
          const response = q(`.net-pulse--response[data-node="${client.id}"]`)

          ambient
            .to(frame, { strokeOpacity: 1, duration: 0.28 }, at)
            .to(idle, { autoAlpha: 0, duration: 0.16 }, at)
            .to(active, { autoAlpha: 1, duration: 0.18 }, at)
            .fromTo(
              request,
              { strokeDashoffset: 1.045, autoAlpha: 1 },
              { strokeDashoffset: 0.045, duration: 1, ease: 'none', immediateRender: false },
              at + 0.05,
            )
            .to(request, { autoAlpha: 0, duration: 0.12 }, at + 0.96)
            .fromTo(
              q('.net-hub__halo'),
              { autoAlpha: 0, scale: 1 },
              { autoAlpha: 0.82, scale: 1.17, svgOrigin: '380 312', duration: 0.42, immediateRender: false },
              at + 0.76,
            )
            .to(
              q('.net-hub__plate'),
              { scale: 1.025, svgOrigin: '380 312', duration: 0.2 },
              at + 0.8,
            )
            .to(
              q('.net-hub__halo'),
              { autoAlpha: 0, scale: 1.4, svgOrigin: '380 312', duration: 0.55 },
              at + 1.13,
            )
            .to(
              q('.net-hub__plate'),
              { scale: 1, svgOrigin: '380 312', duration: 0.34 },
              at + 1.03,
            )
            .to(active, { autoAlpha: 0, duration: 0.16 }, at + 1.2)
            .to(verified, { autoAlpha: 1, duration: 0.22 }, at + 1.26)
            .fromTo(
              response,
              { strokeDashoffset: 1.045, autoAlpha: 1 },
              { strokeDashoffset: 0.045, duration: 0.95, ease: 'none', immediateRender: false },
              at + 1.22,
            )
            .to(response, { autoAlpha: 0, duration: 0.12 }, at + 2.08)
            .to(frame, { strokeOpacity: 0.48, duration: 0.4 }, at + 2.14)
        })

        ambient
          .to(q('.net-state--verified'), { autoAlpha: 0, duration: 0.32 }, FIRST + CLIENTS.length * STEP + 0.05)
          .to(q('.net-state--idle'), { autoAlpha: 1, duration: 0.32 }, '<')

        let started = false
        const observer = new IntersectionObserver(
          (entries) => {
            const visible = entries[0]?.isIntersecting ?? true
            if (visible) {
              if (!started) {
                started = true
                intro.play()
                ambient.play()
              } else {
                intro.resume()
                ambient.resume()
              }
            } else {
              intro.pause()
              ambient.pause()
            }
          },
          { threshold: 0.1 },
        )

        if (root.current) observer.observe(root.current)

        return () => observer.disconnect()
      })
    },
    { scope: root },
  )

  return (
    <div className="identity-network" ref={root}>
      <span className="identity-network__corner identity-network__corner--tl" aria-hidden="true" />
      <span className="identity-network__corner identity-network__corner--tr" aria-hidden="true" />
      <span className="identity-network__corner identity-network__corner--bl" aria-hidden="true" />
      <span className="identity-network__corner identity-network__corner--br" aria-hidden="true" />

      <svg
        className="identity-network__svg"
        viewBox="0 0 760 640"
        role="img"
        aria-labelledby={`${uid}-title ${uid}-desc`}
      >
        <title id={`${uid}-title`}>DinoAuth identity network</title>
        <desc id={`${uid}-desc`}>
          The DinoAuth OpenID Connect identity provider at the center of a network of web, mobile,
          desktop and service applications, issuing signed tokens over OAuth 2.0 and PKCE-secured
          connections.
        </desc>

        <defs>
          <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8da4ff" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#6e8bff" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#6e8bff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-stage`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6e8bff" stopOpacity="0.18" />
            <stop offset="62%" stopColor="#3e55bc" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#6e8bff" stopOpacity="0" />
          </radialGradient>
          <pattern id={`${uid}-dots`} width="31" height="31" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="rgba(158, 177, 214, 0.19)" />
          </pattern>
          <linearGradient id={`${uid}-plate`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#141d30" />
            <stop offset="100%" stopColor="#0b1120" />
          </linearGradient>
          <linearGradient id={`${uid}-node`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#111a2c" />
            <stop offset="100%" stopColor="#0b1120" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="760" height="640" fill={`url(#${uid}-dots)`} opacity="0.6" />
        <circle cx="380" cy="312" r="300" fill={`url(#${uid}-stage)`} />

        <g className="net-meta">
          <text className="net-mono" x="30" y="31">
            ISSUER
          </text>
          <text className="net-mono net-meta__value" x="30" y="46">
            dinoapi.anshdaerrox.me
          </text>
        </g>
        <g className="net-meta net-meta--protocol">
          <text className="net-mono" x="730" y="31" textAnchor="end">
            OIDC · AUTHORIZATION CODE
          </text>
          <text className="net-mono net-meta__value" x="730" y="46" textAnchor="end">
            PKCE S256 · RS256
          </text>
        </g>

        {/* Central trust boundary and identity core */}
        <g className="net-rings">
          <circle className="net-ring net-ring--ticks" cx="380" cy="312" r="190" />
          <circle className="net-ring net-ring--outer" cx="380" cy="312" r="160" />
          <circle className="net-ring net-ring--arc" cx="380" cy="312" r="188" />
          <circle className="net-ring net-ring--inner" cx="380" cy="312" r="136" />
        </g>

        {/* Connector paths: requests travel inward, signed responses travel outward. */}
        {CLIENTS.map((client) => (
          <g key={client.id}>
            <path className="net-link" d={client.responsePath} pathLength={1} />
            <path
              className="net-pulse net-pulse--response"
              data-node={client.id}
              d={client.responsePath}
              pathLength={1}
            />
            <path
              className="net-pulse net-pulse--request"
              data-node={client.id}
              d={client.requestPath}
              pathLength={1}
            />
          </g>
        ))}

        {/* Ports on the hub boundary */}
        <g className="net-ports">
          <circle className="net-port" cx="286" cy="253" r="4" />
          <circle className="net-port" cx="474" cy="253" r="4" />
          <circle className="net-port" cx="286" cy="371" r="4" />
          <circle className="net-port" cx="474" cy="371" r="4" />
        </g>

        <circle className="net-hub__halo" cx="380" cy="312" r="138" fill={`url(#${uid}-halo)`} />

        <g className="net-hub">
          <g className="net-hub__plate">
            <rect x="275" y="245" width="210" height="134" rx="25" fill={`url(#${uid}-plate)`} />
            <rect
              x="275.75"
              y="245.75"
              width="208.5"
              height="132.5"
              rx="24.25"
              fill="none"
              stroke="rgba(165, 184, 230, 0.3)"
              strokeWidth="1"
            />
            <path
              d="M301 246.5h158"
              stroke="rgba(255, 255, 255, 0.24)"
              strokeLinecap="round"
              strokeWidth="1"
            />
            <g className="net-hub__mark" transform="translate(365.6 256) scale(0.72)">
              <path
                d="M7 32V22.4C7 15.1 12.9 9.2 20.2 9.2h4.2l4.2 4.1h4.1a3.1 3.1 0 0 1 3.1 3.1v4.2h-5.2v4.2h-5.2V29h-6.2v3H7Z"
                fill="currentColor"
              />
              <circle cx="24.6" cy="17.3" r="1.25" fill="#0c1321" />
              <path
                d="M17.2 25.2a2.7 2.7 0 1 1 4.1 2.3v2.2h-2.8v-2.2a2.7 2.7 0 0 1-1.3-2.3Z"
                fill="#0c1321"
              />
            </g>
            <text className="net-hub__name" x="380" y="318" textAnchor="middle">
              DinoAuth
            </text>
            <text className="net-hub__kind net-mono" x="380" y="334" textAnchor="middle">
              IDENTITY PROVIDER
            </text>
            <g className="net-hub__badge">
              <rect x="320" y="345" width="120" height="21" rx="10.5" />
              <circle cx="338" cy="355.5" r="2.6" />
              <text className="net-mono" x="347" y="358.3">
                ISSUER · OIDC
              </text>
            </g>
          </g>
        </g>

        {/* Protocol labels sitting on the connector paths */}
        {CLIENTS.map((client) => (
          <g
            className="net-chip"
            key={client.id}
            transform={`translate(${client.chip.x} ${client.chip.y})`}
          >
            <rect width={client.chip.width} height="24" rx="7" />
            <text className="net-mono" x={client.chip.width / 2} y="15.6" textAnchor="middle">
              {client.chip.label}
            </text>
          </g>
        ))}

        {/* Client applications */}
        {CLIENTS.map((client) => (
          <g key={client.id} transform={`translate(${client.x} ${client.y})`} data-node={client.id}>
            <g className="net-node">
              <rect
                className="net-node__frame"
                width="178"
                height="66"
                rx="14"
                fill={`url(#${uid}-node)`}
              />
              <ClientIcon id={client.id} />
              <text className="net-node__name" x="60" y="31">
                {client.label}
              </text>
              <text className="net-node__meta net-mono" x="60" y="46">
                {client.meta}
              </text>
              <ClientState state="idle" />
              <ClientState state="active" />
              <ClientState state="verified" />
            </g>
            <circle
              className="net-port"
              cx={client.x < 300 ? 178 : 0}
              cy={client.id === 'web' ? 54 : 50}
              r="4"
            />
          </g>
        ))}

        <g className="net-legend net-mono">
          <line x1="30" y1="615" x2="52" y2="615" className="net-legend__req" />
          <text x="60" y="618.3">
            AUTHORIZATION REQUEST
          </text>
          <line x1="216" y1="615" x2="238" y2="615" className="net-legend__res" />
          <text x="246" y="618.3">
            SIGNED TOKEN RESPONSE
          </text>
          <text x="730" y="618.3" textAnchor="end">
            /.well-known/openid-configuration
          </text>
        </g>
      </svg>

      <ul className="identity-network__protocols" aria-label="Protocols used across the network">
        {PROTOCOL_LABELS.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
    </div>
  )
}
