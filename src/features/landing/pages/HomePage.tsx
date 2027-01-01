import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Laptop,
  MessageSquare,
  Monitor,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { MotionConfig, motion, useReducedMotion } from 'motion/react'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'
import { ThemeToggle } from '../../../shared/components/ui/theme-toggle'
import { useTheme } from '../../../shared/theme/ThemeProvider'
import { HeroStage } from '../components/HeroStage'
import './HomePage.css'

const DISCOVERY_URL = 'https://dinoapi.anshdaerrox.me/.well-known/openid-configuration'
const SECTION_REVEAL = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut' as const },
  },
}
const NAV_ITEMS = [
  { label: 'Features', href: '#features' },
  { label: 'Benefits', href: '#benefits' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Get started', href: '#get-started' },
]

export function HomePage() {
  const { theme } = useTheme()
  const prefersReducedMotion = useReducedMotion()
  const navRef = useRef<HTMLElement>(null)
  const navBoxRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const nav = navRef.current
    const box = navBoxRef.current
    if (!nav || !box) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const items = Array.from(nav.querySelectorAll<HTMLElement>('.site-nav__item'))
    let shown = false
    let prevX = 0
    let prevY = 0

    const moveTo = (item: HTMLElement | null) => {
      if (!item) {
        shown = false
        gsap.killTweensOf(box)
        gsap.to(box, {
          autoAlpha: 0,
          scaleX: 0.85,
          scaleY: 0.7,
          duration: reduce.matches ? 0 : 0.2,
          ease: 'power2.in',
          overwrite: 'auto',
        })
        return
      }

      const x = item.offsetLeft
      const y = item.offsetTop
      const dirX = Math.sign(x - prevX) || 1
      const dirY = Math.sign(y - prevY)
      prevX = x
      prevY = y

      const geometry = { x, y, width: item.offsetWidth, height: item.offsetHeight, autoAlpha: 1 }
      const duration = reduce.matches ? 0 : 0.42

      if (!shown) {
        shown = true
        gsap.killTweensOf(box)
        gsap.set(box, { ...geometry, scaleX: 0.82, scaleY: 0.72, skewX: 0, skewY: 0 })
        gsap.to(box, {
          scaleX: 1,
          scaleY: 1,
          duration: reduce.matches ? 0 : 0.85,
          ease: 'elastic.out(1, 0.28)',
        })
      } else {
        gsap.killTweensOf(box, 'scaleX,scaleY,skewX,skewY')
        gsap.to(box, { ...geometry, duration, ease: 'power3.out', overwrite: 'auto' })
        // Direction-aware jelly wobble: squash toward the travel direction, then settle elastically.
        gsap
          .timeline()
          .to(
            box,
            {
              scaleX: 1.22,
              scaleY: 0.78,
              skewX: -12 * dirX,
              skewY: dirY ? 9 * dirY : 0,
              duration: reduce.matches ? 0 : 0.09,
              ease: 'power2.out',
            },
            0,
          )
          .to(
            box,
            {
              scaleX: 1,
              scaleY: 1,
              skewX: 0,
              skewY: 0,
              duration: reduce.matches ? 0 : 0.85,
              ease: 'elastic.out(1, 0.28)',
            },
            0.09,
          )
      }
    }

    const cleanups: (() => void)[] = []
    items.forEach((item) => {
      const enter = () => moveTo(item)
      item.addEventListener('mouseenter', enter)
      item.addEventListener('focus', enter)
      cleanups.push(() => {
        item.removeEventListener('mouseenter', enter)
        item.removeEventListener('focus', enter)
      })
    })

    const leave = () => moveTo(null)
    const blur = (event: FocusEvent) => {
      if (!nav.contains(event.relatedTarget as Node | null)) moveTo(null)
    }
    nav.addEventListener('mouseleave', leave)
    nav.addEventListener('focusout', blur)
    cleanups.push(() => {
      nav.removeEventListener('mouseleave', leave)
      nav.removeEventListener('focusout', blur)
    })

    return () => cleanups.forEach((fn) => fn())
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell" data-theme={theme}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <header className="site-header">
          <div className="site-header__inner">
            <Link className="wordmark" to="/" aria-label="DinoAuth home">
              <DinoAuthMark className="wordmark__mark" />
              <span>DinoAuth</span>
            </Link>

            <nav className="site-nav" aria-label="Main navigation" ref={navRef}>
              <span className="site-nav__box" ref={navBoxRef} aria-hidden="true" />
              {NAV_ITEMS.map((item) => (
                <a className="site-nav__item" href={item.href} key={item.href}>
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>

            <div className="site-header__actions">
              <ThemeToggle />
              <Link className="login-button" to="/sign-in">
                Log in
              </Link>
            </div>
          </div>
        </header>

        <main id="main">
          <HeroStage />

          <motion.section
            className="page-section feature-section"
            id="features"
            aria-labelledby="features-title"
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView={prefersReducedMotion ? undefined : 'visible'}
            viewport={prefersReducedMotion ? undefined : { once: true, amount: 0.16 }}
            variants={prefersReducedMotion ? undefined : SECTION_REVEAL}
          >
            <div className="section-heading">
              <p className="section-kicker">Built on familiar standards</p>
              <h2 id="features-title">The details are serious. The setup stays simple.</h2>
              <p>
                Add a standards-based identity provider without rebuilding
                sign-in for every client.
              </p>
            </div>

            <div className="feature-grid">
              <article className="feature-card feature-card--integration">
                <div className="feature-card__top">
                  <span className="feature-icon" aria-hidden="true">
                    <Code2 size={21} strokeWidth={1.9} />
                  </span>
                  <span className="feature-card__tag">Easy integration</span>
                </div>
                <h3>Start with one discovery document.</h3>
                <p>
                  Find the issuer and available endpoints, then register the
                  exact redirect URI your client will use.
                </p>
                <div className="feature-endpoint">
                  <span>GET</span>
                  <code>/.well-known/openid-configuration</code>
                </div>
                <a
                  className="text-link"
                  href={DISCOVERY_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open OIDC discovery <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </article>

              <article className="feature-card feature-card--security">
                <div className="feature-card__top">
                  <span className="feature-icon feature-icon--lime" aria-hidden="true">
                    <ShieldCheck size={21} strokeWidth={1.9} />
                  </span>
                  <span className="feature-card__tag">Security controls</span>
                </div>
                <h3>Proof stays with your client.</h3>
                <p>
                  Public clients use PKCE with <code>S256</code>. Authorization
                  codes are short-lived and consumed once.
                </p>
                <div className="feature-code">
                  <span>code_challenge_method</span>
                  <strong>S256</strong>
                </div>
              </article>

              <article className="feature-card feature-card--platforms">
                <div className="feature-card__top">
                  <span className="feature-icon feature-icon--coral" aria-hidden="true">
                    <Monitor size={21} strokeWidth={1.9} />
                  </span>
                  <span className="feature-card__tag">Multiple platforms</span>
                </div>
                <h3>One protocol across your clients.</h3>
                <p>
                  Use OAuth or OIDC libraries that fit the apps you already
                  build.
                </p>
                <div className="platform-list" aria-label="Web, mobile, and desktop">
                  <span>
                    <Monitor size={19} strokeWidth={1.8} aria-hidden="true" />
                    Web
                  </span>
                  <span>
                    <Smartphone size={19} strokeWidth={1.8} aria-hidden="true" />
                    Mobile
                  </span>
                  <span>
                    <Laptop size={19} strokeWidth={1.8} aria-hidden="true" />
                    Desktop
                  </span>
                </div>
              </article>

              <article className="feature-card feature-card--standards">
                <div className="feature-card__top">
                  <span className="feature-icon" aria-hidden="true">
                    <Code2 size={21} strokeWidth={1.9} />
                  </span>
                  <span className="feature-card__tag">Open standards</span>
                </div>
                <h3>Keep your client libraries.</h3>
                <p>
                  Integrate with the OAuth 2.0 and OpenID Connect tools your
                  team already knows.
                </p>
                <div className="standard-list" aria-label="OAuth 2.0 and OpenID Connect">
                  <span>OAuth 2.0</span>
                  <span>OpenID Connect</span>
                </div>
              </article>
            </div>
          </motion.section>

          <motion.section
            className="page-section benefits-section"
            id="benefits"
            aria-labelledby="benefits-title"
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView={prefersReducedMotion ? undefined : 'visible'}
            viewport={prefersReducedMotion ? undefined : { once: true, amount: 0.16 }}
            variants={prefersReducedMotion ? undefined : SECTION_REVEAL}
          >
            <div className="section-heading section-heading--left">
              <p className="section-kicker">More room for your product</p>
              <h2 id="benefits-title">Your app stays focused on its own experience.</h2>
              <p>
                Keep identity separate from your product UI, while relying on a
                protocol your team already understands.
              </p>
            </div>

            <div className="benefit-grid">
              <article className="benefit-card benefit-card--main">
                <h3>Build your product, not another identity screen.</h3>
                <div className="benefit-route" aria-label="Your app, DinoAuth, then your app">
                  <span>Your app</span>
                  <ArrowRight size={17} aria-hidden="true" />
                  <span>DinoAuth</span>
                  <ArrowRight size={17} aria-hidden="true" />
                  <span>Your app</span>
                </div>
                <p>
                  Let DinoAuth handle sign-in while your app stays centered on
                  what makes it useful.
                </p>
              </article>

              <article className="benefit-card benefit-card--users">
                <span className="benefit-card__symbol" aria-hidden="true">
                  <Smartphone size={22} strokeWidth={1.8} />
                </span>
                <h3>One familiar sign-in destination.</h3>
                <p>
                  Your clients can send users through a consistent identity
                  provider.
                </p>
              </article>

              <article className="benefit-card benefit-card--teams">
                <span className="benefit-card__symbol" aria-hidden="true">
                  <Code2 size={22} strokeWidth={1.8} />
                </span>
                <h3>Less protocol guesswork.</h3>
                <p>
                  Discovery metadata and explicit redirect rules make the
                  integration easier to inspect.
                </p>
              </article>
            </div>
          </motion.section>

          <motion.section
            className="page-section testimonials-section"
            id="reviews"
            aria-labelledby="reviews-title"
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView={prefersReducedMotion ? undefined : 'visible'}
            viewport={prefersReducedMotion ? undefined : { once: true, amount: 0.16 }}
            variants={prefersReducedMotion ? undefined : SECTION_REVEAL}
          >
            <div className="section-heading">
              <p className="section-kicker">Early access</p>
              <h2 id="reviews-title">Reviews from real teams, when they’re ready.</h2>
              <p>
                Customer stories belong to the people who share them. We’ll
                publish feedback with permission.
              </p>
            </div>

            <article className="reviews-empty">
              <div className="reviews-empty__icon" aria-hidden="true">
                <MessageSquare size={24} strokeWidth={1.8} />
              </div>
              <div className="reviews-empty__copy">
                <span className="reviews-empty__label">Customer feedback</span>
                <h3>No public reviews yet.</h3>
                <p>
                  Ratings and quotes will appear here after customers choose to
                  share their experience.
                </p>
              </div>
              <span className="reviews-empty__status">No ratings published</span>
            </article>
          </motion.section>

          <motion.section
            className="get-started-section"
            id="get-started"
            aria-labelledby="get-started-title"
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView={prefersReducedMotion ? undefined : 'visible'}
            viewport={prefersReducedMotion ? undefined : { once: true, amount: 0.16 }}
            variants={prefersReducedMotion ? undefined : SECTION_REVEAL}
          >
            <div className="get-started-section__inner">
              <div className="get-started-section__copy">
                <p className="section-kicker">Your next step</p>
                <h2 id="get-started-title">Make sign-in the easy part.</h2>
                <p>
                  Check the issuer and endpoints, then connect a client using
                  its registered redirect URI.
                </p>
              </div>
              <div className="get-started-section__actions">
                <a
                  className="button button--light"
                  href={DISCOVERY_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open OIDC discovery <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a className="button button--light-outline" href="#features">
                  Review features
                </a>
              </div>
            </div>
          </motion.section>
        </main>

        <footer className="site-footer">
          <Link className="wordmark" to="/" aria-label="DinoAuth home">
            <DinoAuthMark className="wordmark__mark" />
            <span>DinoAuth</span>
          </Link>
          <nav className="footer-nav" aria-label="Footer navigation">
            <a href={DISCOVERY_URL} target="_blank" rel="noreferrer">
              OIDC discovery
            </a>
            <a href="#features">Features</a>
            <a href="#benefits">Benefits</a>
          </nav>
          <div className="footer-contact">
            <span>Social links coming soon</span>
            <span>Contact details coming soon</span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  )
}
