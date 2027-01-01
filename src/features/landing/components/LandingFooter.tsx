import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'

const ISSUER_URL = 'https://dinoapi.anshdaerrox.me'
const DISCOVERY_URL = `${ISSUER_URL}/.well-known/openid-configuration`
const JWKS_URL = `${ISSUER_URL}/.well-known/jwks.json`

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Platform', href: '/#platform' },
      { label: 'How it works', href: '/#how-it-works' },
      { label: 'Security', href: '/#security' },
    ],
  },
  {
    title: 'Build',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'OIDC discovery', href: DISCOVERY_URL, external: true },
      { label: 'JWKS', href: JWKS_URL, external: true },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', href: '/sign-in' },
      { label: 'Create account', href: '/sign-up' },
    ],
  },
]

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-container landing-footer__grid">
        <div className="landing-footer__brand">
          <Link className="landing-brand" to="/" aria-label="DinoAuth home">
            <DinoAuthMark className="landing-brand__mark" />
            <span>DinoAuth</span>
          </Link>
          <p>
            An OpenID Connect identity provider for teams building authentication across web,
            mobile and desktop applications.
          </p>
          <span className="landing-footer__issuer">
            <i aria-hidden="true" />
            Hosted issuer
            <code>dinoapi.anshdaerrox.me</code>
          </span>
        </div>

        {COLUMNS.map((column) => (
          <nav className="landing-footer__col" key={column.title} aria-label={`${column.title} links`}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) =>
                link.external ? (
                  <li key={link.label}>
                    <a href={link.href} target="_blank" rel="noreferrer">
                      {link.label}
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                ) : link.href.startsWith('/docs') || link.href.startsWith('/sign') ? (
                  <li key={link.label}>
                    <Link to={link.href}>{link.label}</Link>
                  </li>
                ) : (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ),
              )}
            </ul>
          </nav>
        ))}
      </div>

      <div className="landing-container landing-footer__base">
        <span>© 2026 DinoAuth</span>
        <span className="landing-footer__mono">OAuth 2.0 · OpenID Connect · PKCE S256 · RS256</span>
      </div>
    </footer>
  )
}
