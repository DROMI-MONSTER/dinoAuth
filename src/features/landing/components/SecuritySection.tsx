import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import './SecuritySection.css'

const IMPLEMENTED = [
  {
    title: 'PKCE S256 enforced',
    copy: (
      <>
        Authorization requests must include a code challenge. The token endpoint validates the
        original 43–128 character URL-safe verifier against it.
      </>
    ),
  },
  {
    title: 'Exact redirect matching',
    copy: (
      <>
        Authorization requests must match a registered redirect URI. Codes are single-use, bound
        to the client and exact URI, and expire quickly.
      </>
    ),
  },
  {
    title: 'RS256-signed tokens',
    copy: (
      <>
        Access tokens (15 min) and ID tokens (5 min) are signed RSA JWTs. Verification keys are
        published at JWKS with a matching <code>kid</code>.
      </>
    ),
  },
  {
    title: 'HttpOnly sessions',
    copy: (
      <>
        <code>idp_session</code> lasts 24 hours with <code>SameSite=Lax</code> and{' '}
        <code>Secure</code> in production. Resume and consent transactions are separate,
        short-lived cookies.
      </>
    ),
  },
  {
    title: 'Account protections',
    copy: (
      <>
        Passwords are hashed with bcrypt, sign-up payloads are validated with Zod, and unverified
        accounts cannot sign in.
      </>
    ),
  },
  {
    title: 'Uncached token responses',
    copy: (
      <>
        Token responses set <code>Cache-Control: no-store</code> and <code>Pragma: no-cache</code>
        . Authorization codes are consumed once.
      </>
    ),
  },
]

export function SecuritySection() {
  return (
    <section
      id="security"
      className="security-section landing-section landing-section--rule"
      aria-labelledby="security-title"
    >
      <div className="landing-container">
        <SectionHeading
          index="04"
          eyebrow="Security"
          id="security-title"
          title={
            <>
              Protocol details, <span className="text-accent">not security theater</span>.
            </>
          }
          description="DinoAuth is built for development and integration testing. The controls below are implemented in the current codebase — and its boundaries are documented just as clearly."
        />

        <div className="security-grid">
          <div className="security-implemented" data-reveal>
            <h3>
              <ShieldCheck size={18} strokeWidth={2} aria-hidden="true" />
              Implemented today
            </h3>
            <ul className="security-list">
              {IMPLEMENTED.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <span>{item.copy}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="security-boundaries" data-reveal aria-labelledby="boundaries-title">
            <p className="security-boundaries__kicker">Current boundaries</p>
            <h3 id="boundaries-title">Before you run this publicly</h3>
            <p>
              DinoAuth is suitable for development and integration testing today. It is not
              production-hardened without additional security and operations work:
            </p>
            <ul>
              <li>
                <code>POST /oauth/client</code> has no authentication. Do not expose it to
                untrusted users or the public internet.
              </li>
              <li>
                No rate limiting, general security headers, CORS policy or CSRF/origin protection
                is configured yet.
              </li>
              <li>
                The consent page needs a protected details endpoint before a real consent UI can
                display scopes safely.
              </li>
              <li>
                Signing keys load from <code>cert/</code> on disk. Provision a dedicated, stable
                keypair before deployment.
              </li>
              <li>
                No refresh-token grant, UserInfo endpoint or token revocation. The health route
                checks liveness only.
              </li>
            </ul>
            <Link className="landing-text-link" to="/docs#limitations">
              Read the full limitations
              <ArrowRight size={15} strokeWidth={2.1} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </section>
  )
}
