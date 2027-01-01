import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen } from 'lucide-react'
import { IdentityNetwork } from './IdentityNetwork'
import { gsap, registerLandingGsap, useGSAP } from '../motion/gsap'
import './HeroSection.css'

const HERO_FACTS = [
  { label: 'Flow', value: 'Authorization Code + PKCE' },
  { label: 'Discovery', value: 'OpenID Connect metadata' },
  { label: 'Tokens', value: 'RS256-signed JWTs' },
]

export function HeroSection() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      registerLandingGsap()
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(root)
        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })

        intro
          .from(q('.hero__eyebrow'), { autoAlpha: 0, y: 10, duration: 0.45 }, 0)
          .from(
            q('.hero__line-inner'),
            { yPercent: 112, duration: 0.92, stagger: 0.075 },
            0.08,
          )
          .from(q('.hero__copy'), { autoAlpha: 0, y: 14, duration: 0.55 }, 0.36)
          .from(q('.hero__actions'), { autoAlpha: 0, y: 14, duration: 0.55 }, 0.46)
          .from(q('.hero__facts'), { autoAlpha: 0, y: 12, duration: 0.55 }, 0.56)
      })
    },
    { scope: root },
  )

  return (
    <section className="hero" aria-labelledby="hero-title" ref={root}>
      <div className="hero__grid-bg" aria-hidden="true" />
      <div className="hero__aura" aria-hidden="true" />

      <div className="landing-container hero__inner">
        <div className="hero__copy-col">
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden="true" />
            OpenID Connect · Identity infrastructure
          </p>

          <h1 className="hero__title" id="hero-title">
            <span className="hero__line">
              <span className="hero__line-inner">Identity</span>
            </span>{' '}
            <span className="hero__line">
              <span className="hero__line-inner">infrastructure,</span>
            </span>{' '}
            <span className="hero__line">
              <span className="hero__line-inner">built for</span>
            </span>{' '}
            <span className="hero__line">
              <span className="hero__line-inner hero__line-inner--accent">
                developers<span className="hero__period">.</span>
              </span>
            </span>
          </h1>

          <p className="hero__copy">
            Secure authentication and authorization for your applications. One identity provider,
            multiple clients, seamless sign-in.
          </p>

          <div className="hero__actions">
            <a className="landing-btn landing-btn--primary landing-btn--large" href="#platform">
              Explore DinoAuth
              <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </a>
            <Link className="landing-btn landing-btn--secondary landing-btn--large" to="/docs">
              <BookOpen size={16} strokeWidth={1.9} aria-hidden="true" />
              View Documentation
            </Link>
          </div>

          <dl className="hero__facts" aria-label="Protocol foundations">
            {HERO_FACTS.map((fact) => (
              <div className="hero__fact" key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hero__visual">
          <IdentityNetwork />
        </div>
      </div>
    </section>
  )
}
