import { ArrowUpRight } from 'lucide-react'
import { CodeBlock } from './CodeBlock'
import { SectionHeading } from './SectionHeading'
import './DeveloperSection.css'

const ISSUER_URL = 'https://dinoapi.anshdaerrox.me'
const DISCOVERY_URL = `${ISSUER_URL}/.well-known/openid-configuration`
const JWKS_URL = `${ISSUER_URL}/.well-known/jwks.json`

const STEPS = [
  {
    title: 'Register a client',
    copy: (
      <>
        A development-only <code>POST /oauth/client</code> returns a client ID. Confidential
        clients receive a secret once — store it securely. The route is unauthenticated, so keep
        it off the public internet.
      </>
    ),
  },
  {
    title: 'Redirect to authorize',
    copy: (
      <>
        Send the browser to <code>/oauth/authorize</code> with a PKCE S256 challenge, scopes,
        optional <code>state</code> and <code>nonce</code>, and the exact registered redirect URI.
      </>
    ),
  },
  {
    title: 'Exchange the code',
    copy: (
      <>
        Post the authorization code, exact redirect URI and original verifier to{' '}
        <code>/oauth/token</code> over the back channel. Confidential clients also send HTTP
        Basic credentials.
      </>
    ),
  },
  {
    title: 'Verify with JWKS',
    copy: (
      <>
        Validate RS256 signatures against <code>/.well-known/jwks.json</code>, then check issuer,
        audience, expiry and nonce. Access tokens last 15 minutes; ID tokens last 5.
      </>
    ),
  },
]

const REGISTER_CODE = `curl -X POST https://dinoapi.anshdaerrox.me/oauth/client \\
  -H 'Content-Type: application/json' \\
  -d '{
    "client_name": "Example Application",
    "client_type": "public",
    "redirect_uri": "https://app.example/callback",
    "scope": "openid profile email"
  }'`

const AUTHORIZE_CODE = `const authorizeUrl =
  'https://dinoapi.anshdaerrox.me/oauth/authorize' +
  '?response_type=code' +
  '&client_id=CLIENT_ID' +
  '&redirect_uri=' + encodeURIComponent('https://app.example/callback') +
  '&scope=' + encodeURIComponent('openid profile email') +
  '&state=RANDOM_STATE' +
  '&nonce=RANDOM_NONCE' +
  '&code_challenge=PKCE_CHALLENGE' +
  '&code_challenge_method=S256'`

const TOKEN_CODE = `curl -X POST https://dinoapi.anshdaerrox.me/oauth/token \\
  -H 'Content-Type: application/x-www-form-urlencoded' \\
  --data-urlencode 'grant_type=authorization_code' \\
  --data-urlencode 'client_id=CLIENT_ID' \\
  --data-urlencode 'code=AUTHORIZATION_CODE' \\
  --data-urlencode 'redirect_uri=https://app.example/callback' \\
  --data-urlencode 'code_verifier=ORIGINAL_PKCE_VERIFIER'`

export function DeveloperSection() {
  return (
    <section
      id="developers"
      className="dev-section landing-section landing-section--rule"
      aria-labelledby="developers-title"
    >
      <div className="landing-container">
        <SectionHeading
          index="03"
          eyebrow="Developer experience"
          id="developers-title"
          title={
            <>
              Standard OAuth.
              <br />
              <span className="text-accent">No proprietary SDK</span> required.
            </>
          }
          description="Use any OAuth 2.0 or OpenID Connect client library that supports Authorization Code with PKCE S256. Discovery metadata, conventional endpoints and predictable errors are all you need."
        />

        <div className="dev-grid">
          <div className="dev-path" data-reveal>
            <ol className="dev-steps">
              {STEPS.map((step, index) => (
                <li className="dev-step" key={step.title}>
                  <span className="dev-step__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="dev-step__body">
                    <h3>{step.title}</h3>
                    <p>{step.copy}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="dev-issuer">
              <p className="dev-kicker">Hosted issuer</p>
              <a className="dev-issuer__url" href={ISSUER_URL} target="_blank" rel="noreferrer">
                <code>https://dinoapi.anshdaerrox.me</code>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <p>API routes are mounted at the origin root — there is no /api prefix.</p>
              <div className="dev-issuer__links">
                <a href={DISCOVERY_URL} target="_blank" rel="noreferrer">
                  Discovery document
                  <ArrowUpRight size={11} aria-hidden="true" />
                </a>
                <a href={JWKS_URL} target="_blank" rel="noreferrer">
                  JWKS
                  <ArrowUpRight size={11} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="dev-code" data-reveal>
            <CodeBlock title="Register a client" label="development only" code={REGISTER_CODE} />
            <CodeBlock title="Build the authorization redirect" label="browser" code={AUTHORIZE_CODE} />
            <CodeBlock title="Exchange the code" label="back channel" code={TOKEN_CODE} />
          </div>
        </div>
      </div>
    </section>
  )
}
