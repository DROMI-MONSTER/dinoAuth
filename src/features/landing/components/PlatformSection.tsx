import { ArrowUpRight, Check } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import './PlatformSection.css'

const ISSUER_URL = 'https://dinoapi.anshdaerrox.me'
const DISCOVERY_URL = `${ISSUER_URL}/.well-known/openid-configuration`
const JWKS_URL = `${ISSUER_URL}/.well-known/jwks.json`

const FLOW_STEPS = [
  {
    label: 'Authorize',
    detail: 'Client redirects the browser with a PKCE challenge.',
    endpoint: 'GET /oauth/authorize',
  },
  {
    label: 'Sign in + consent',
    detail: 'DinoAuth authenticates the user and records scoped access.',
    endpoint: 'POST /sign-in',
  },
  {
    label: 'Exchange',
    detail: 'Back channel returns signed tokens for the code and verifier.',
    endpoint: 'POST /oauth/token',
  },
]

const FLOW_SPECS = ['response_type=code', 'PKCE S256', 'state', 'nonce']

const ACCOUNT_POINTS = [
  <>
    Email verification, password recovery and bcrypt-hashed passwords
  </>,
  <>
    HttpOnly <code>idp_session</code> cookie, 24 hours, <code>SameSite=Lax</code>
  </>,
  <>
    Exact redirect URI and allowed-scope checks on every request
  </>,
  <>
    Per-user, per-client grants — consent is skipped once every scope is granted
  </>,
]

export function PlatformSection() {
  return (
    <section
      id="platform"
      className="platform-section landing-section landing-section--rule"
      aria-labelledby="platform-title"
    >
      <div className="landing-container">
        <SectionHeading
          index="01"
          eyebrow="Platform"
          id="platform-title"
          title={
            <>
              One identity provider for <span className="text-accent">every client</span> you
              ship.
            </>
          }
          description="DinoAuth handles the OAuth 2.0 and OpenID Connect protocol surface, so web, mobile, desktop and service clients share one issuer, one account and one set of signing keys."
        />

        <div className="platform-grid">
          <article className="platform-card platform-card--flow" data-reveal>
            <span className="platform-card__num" aria-hidden="true">
              A
            </span>
            <h3>Authorization Code + PKCE</h3>
            <p>
              The standard flow for public clients. Only the SHA-256 challenge travels in the
              browser; the verifier stays private and is checked when the code is exchanged.
            </p>

            <ol className="platform-flow">
              {FLOW_STEPS.map((step, index) => (
                <li key={step.label}>
                  <span className="platform-flow__step" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="platform-flow__label">
                    <strong>{step.label}</strong>
                    <small>{step.detail}</small>
                  </span>
                  <code className="platform-flow__endpoint">{step.endpoint}</code>
                </li>
              ))}
            </ol>

            <ul className="platform-flow__specs" aria-label="Flow parameters">
              {FLOW_SPECS.map((spec) => (
                <li key={spec}>{spec}</li>
              ))}
            </ul>
          </article>

          <article className="platform-card platform-card--discovery" data-reveal>
            <span className="platform-card__num" aria-hidden="true">
              B
            </span>
            <h3>Discovery and public keys</h3>
            <p>
              Point OIDC clients at one metadata document. Resource servers verify tokens locally
              against the published signing keys.
            </p>

            <div className="platform-endpoints">
              <a className="platform-endpoint" href={DISCOVERY_URL} target="_blank" rel="noreferrer">
                <span className="platform-endpoint__method">GET</span>
                <code>/.well-known/openid-configuration</code>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a className="platform-endpoint" href={JWKS_URL} target="_blank" rel="noreferrer">
                <span className="platform-endpoint__method">GET</span>
                <code>/.well-known/jwks.json</code>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>

            <p className="platform-card__note">
              Served by the hosted issuer at <code>dinoapi.anshdaerrox.me</code>. The private
              signing key never leaves the server.
            </p>
          </article>

          <article className="platform-card platform-card--tokens" data-reveal>
            <span className="platform-card__num" aria-hidden="true">
              C
            </span>
            <h3>Short-lived, signed JWTs</h3>
            <p>
              Access and ID tokens are signed with RS256 and verified through JWKS. Both expire
              quickly and token responses are never cached.
            </p>

            <div className="platform-tokens">
              <section className="platform-token" aria-label="ID token lifetime">
                <span className="platform-token__top">
                  <span className="platform-token__label">ID token</span>
                  <span className="platform-token__alg">RS256</span>
                </span>
                <strong>
                  5<small>min</small>
                </strong>
                <span className="platform-token__meta">
                  aud = client ID
                  <br />
                  nonce echoed when sent
                </span>
              </section>
              <section className="platform-token" aria-label="Access token lifetime">
                <span className="platform-token__top">
                  <span className="platform-token__label">Access token</span>
                  <span className="platform-token__alg">RS256</span>
                </span>
                <strong>
                  15<small>min</small>
                </strong>
                <span className="platform-token__meta">
                  Bearer · expires_in 900
                  <br />
                  issuer, subject, scope
                </span>
              </section>
            </div>
          </article>

          <article className="platform-card platform-card--accounts" data-reveal>
            <span className="platform-card__num" aria-hidden="true">
              D
            </span>
            <h3>Accounts, sessions and scoped consent</h3>
            <p>
              Everything around the flow is included: verified accounts, cookie-backed sessions and
              first-time consent with per-client grants.
            </p>

            <ul className="platform-checks">
              {ACCOUNT_POINTS.map((point, index) => (
                <li key={index}>
                  <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}
