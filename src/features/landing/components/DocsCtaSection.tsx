import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import './DocsCtaSection.css'

const DISCOVERY_URL = 'https://dinoapi.anshdaerrox.me/.well-known/openid-configuration'

const REFERENCE_LINKS = [
  { index: '01', label: 'Endpoint reference', to: '/docs#endpoints' },
  { index: '02', label: 'Authorization request', to: '/docs#authorization' },
  { index: '03', label: 'Tokens and signing keys', to: '/docs#tokens' },
  { index: '04', label: 'Current limitations', to: '/docs#limitations' },
]

export function DocsCtaSection() {
  return (
    <section
      id="docs-cta"
      className="docs-cta landing-section landing-section--rule"
      aria-labelledby="docs-cta-title"
    >
      <div className="landing-container">
        <div className="docs-cta__panel" data-reveal>
          <div className="docs-cta__grid" aria-hidden="true" />

          <div className="docs-cta__content">
            <p className="docs-cta__eyebrow">Documentation</p>
            <h2 id="docs-cta-title">Everything you need to integrate, in one reference.</h2>
            <p>
              Endpoints, request parameters, token lifetimes and current limitations — written
              directly from the implementation, so what you read is what runs.
            </p>
            <div className="docs-cta__actions">
              <Link className="landing-btn landing-btn--light landing-btn--large" to="/docs">
                Open documentation
                <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </Link>
              <a
                className="landing-btn landing-btn--secondary landing-btn--large"
                href={DISCOVERY_URL}
                target="_blank"
                rel="noreferrer"
              >
                Discovery document
                <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>

          <nav className="docs-cta__index" aria-label="Documentation highlights">
            <p>Inside the reference</p>
            <ul>
              {REFERENCE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>
                    <span>{link.index}</span>
                    {link.label}
                    <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  )
}
