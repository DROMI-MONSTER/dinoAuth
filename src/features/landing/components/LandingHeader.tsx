import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'

const NAV_LINKS = [
  { label: 'Platform', href: '/#platform' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Developers', href: '/#developers' },
  { label: 'Security', href: '/#security' },
]

export function LandingHeader({ current = 'home' }: { current?: 'home' | 'docs' }) {
  return (
    <header className="landing-header">
      <div className="landing-container landing-header__inner">
        <Link className="landing-brand" to="/" aria-label="DinoAuth home">
          <DinoAuthMark className="landing-brand__mark" />
          <span>DinoAuth</span>
        </Link>

        <nav className="landing-nav" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a key={item.href} className="landing-nav__link" href={item.href}>
              {item.label}
            </a>
          ))}
          <Link
            className="landing-nav__link"
            to="/docs"
            aria-current={current === 'docs' ? 'page' : undefined}
          >
            Docs
          </Link>
        </nav>

        <div className="landing-header__actions">
          <Link className="landing-header__signin" to="/sign-in">
            Sign in
          </Link>
          <Link className="landing-btn landing-btn--small landing-btn--light" to="/sign-up">
            Get started
            <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  )
}
