import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowUpRight, CircleAlert, Info } from 'lucide-react'
import { CodeBlock } from '../components/CodeBlock'
import { LandingFooter } from '../components/LandingFooter'
import { LandingHeader } from '../components/LandingHeader'
import '../styles/landing.css'
import './DocsPage.css'

const ISSUER_URL = 'https://dinoapi.anshdaerrox.me'
const DISCOVERY_URL = `${ISSUER_URL}/.well-known/openid-configuration`
const JWKS_URL = `${ISSUER_URL}/.well-known/jwks.json`
const HEALTH_URL = `${ISSUER_URL}/health`

const TOC_GROUPS = [
  {
    label: 'Start',
    items: [
      { id: 'overview', index: '01', label: 'Overview' },
      { id: 'endpoints', index: '02', label: 'Endpoint reference' },
    ],
  },
  {
    label: 'Protocol',
    items: [
      { id: 'clients', index: '03', label: 'Client registration' },
      { id: 'authorization', index: '04', label: 'Authorization request' },
      { id: 'consent', index: '05', label: 'Consent and sessions' },
      { id: 'token-exchange', index: '06', label: 'Token exchange' },
      { id: 'tokens', index: '07', label: 'Tokens and keys' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'limitations', index: '08', label: 'Limitations' },
      { id: 'local-development', index: '09', label: 'Local development' },
    ],
  },
]

const ENDPOINTS = [
  {
    method: 'POST',
    path: '/sign-up',
    access: 'Public',
    purpose:
      'Creates an unverified account and sends a verification email. Email failures are logged and swallowed.',
  },
  {
    method: 'POST',
    path: '/verify-email/:token',
    access: 'Public',
    purpose: 'Consumes a single-use verification token (20-minute expiry) and enables sign-in.',
  },
  {
    method: 'POST',
    path: '/sign-in',
    access: 'Public',
    purpose:
      'Requires a verified account. Sets an HttpOnly idp_session cookie and resumes a pending OAuth request.',
  },
  {
    method: 'POST',
    path: '/forget-password',
    access: 'Public',
    purpose:
      'Creates a single-use 15-minute reset token. Returns 404 for unknown email addresses.',
  },
  {
    method: 'POST',
    path: '/reset-password/:token',
    access: 'Public',
    purpose: 'Resets the password using a single-use token valid for 15 minutes.',
  },
  {
    method: 'POST',
    path: '/logout',
    access: 'Session',
    purpose: 'Deletes the current session and clears the idp_session cookie.',
  },
  {
    method: 'GET',
    path: '/me',
    access: 'Session',
    purpose: 'Returns the current profile. 401 when missing or expired; 403 for unverified accounts.',
  },
  {
    method: 'POST',
    path: '/oauth/client',
    access: 'None · dev only',
    purpose:
      'Registers one public or confidential client and one exact redirect URI. Unauthenticated; do not expose publicly.',
  },
  {
    method: 'GET',
    path: '/oauth/authorize',
    access: 'Public',
    purpose: 'Starts the Authorization Code flow with PKCE S256.',
  },
  {
    method: 'POST',
    path: '/oauth/consent',
    access: 'Session + transaction',
    purpose: 'Approves or denies a stored consent transaction and redirects to the client callback.',
  },
  {
    method: 'POST',
    path: '/oauth/token',
    access: 'Client auth / PKCE',
    purpose:
      'Exchanges an authorization code for tokens. Accepts JSON and form-encoded request bodies.',
  },
  {
    method: 'GET',
    path: '/.well-known/openid-configuration',
    access: 'Public',
    purpose: 'OpenID Connect discovery metadata: issuer, endpoints and supported algorithms.',
  },
  {
    method: 'GET',
    path: '/.well-known/jwks.json',
    access: 'Public',
    purpose: 'Public RSA signing key with matching kid. Publicly cacheable for 5 minutes.',
  },
  {
    method: 'GET',
    path: '/health',
    access: 'Public',
    purpose: 'Process liveness check only; does not test PostgreSQL or email delivery.',
  },
]

const CLIENT_RULES = [
  { field: 'client_name', rule: '2–50 characters. Duplicate names return 409.' },
  { field: 'client_type', rule: 'public or confidential.' },
  {
    field: 'redirect_uri',
    rule: 'Absolute URL up to 2048 characters. Unique across all clients; duplicates return 409.',
  },
  { field: 'scope', rule: 'Must include openid.' },
]

const AUTHORIZE_PARAMS = [
  { name: 'response_type', rule: 'Required. Must be code.' },
  { name: 'client_id', rule: 'Required. Registered client UUID.' },
  {
    name: 'redirect_uri',
    rule: 'Required. Must exactly match the URI registered for the client.',
  },
  {
    name: 'scope',
    rule: 'Required. Space-delimited scopes allowed for the client; must include openid.',
  },
  {
    name: 'code_challenge',
    rule: 'Required. Base64url SHA-256 digest of the PKCE verifier.',
  },
  { name: 'code_challenge_method', rule: 'Required. Must be S256.' },
  { name: 'state', rule: 'Optional. 1–512 characters; returned to the callback unchanged.' },
  { name: 'nonce', rule: 'Optional. 1–255 characters; included in the ID token when supplied.' },
]

const TOKEN_PARAMS = [
  { field: 'grant_type', rule: 'Required. Must be authorization_code.' },
  {
    field: 'code',
    rule: 'Required. The authorization code. Bound to the client and exact redirect URI, and consumed once.',
  },
  {
    field: 'redirect_uri',
    rule: 'Required. Absolute URI that must exactly match the authorization request.',
  },
  {
    field: 'code_verifier',
    rule: 'Required. Original 43–128 character URL-safe PKCE verifier; S256 is validated.',
  },
  {
    field: 'client_id',
    rule: 'Public clients include it in the body. Confidential clients use HTTP Basic and omit it.',
  },
  {
    field: 'client_secret',
    rule: 'Confidential clients authenticate with HTTP Basic; the secret is compared against its stored hash.',
  },
]

const LIFETIMES = [
  {
    item: 'idp_session cookie',
    lifetime: '24 hours',
    note: 'HttpOnly, SameSite=Lax, path /; Secure in production',
  },
  {
    item: 'resume_session cookie',
    lifetime: '5 minutes',
    note: 'HttpOnly; cleared when sign-in resumes OAuth',
  },
  { item: 'consent_transaction cookie', lifetime: '2 minutes', note: 'HttpOnly, single-use' },
  {
    item: 'Authorization code (existing grant)',
    lifetime: '1 minute',
    note: 'Single-use; bound to client and exact redirect URI',
  },
  {
    item: 'Authorization code (after consent)',
    lifetime: '5 minutes',
    note: 'Single-use; bound to client and exact redirect URI',
  },
  { item: 'Access token', lifetime: '15 minutes', note: 'RS256; expires_in 900' },
  { item: 'ID token', lifetime: '5 minutes', note: 'RS256; aud = client ID' },
  { item: 'Password reset token', lifetime: '15 minutes', note: 'Single-use' },
  {
    item: 'Email verification token',
    lifetime: '20 minutes',
    note: 'Email copy currently says 24 hours — see Limitations',
  },
  { item: 'JWKS response', lifetime: '5 minutes', note: 'Publicly cacheable' },
]

const LIMITATIONS = [
  {
    title: 'Not production-hardened',
    copy: 'DinoAuth is suitable for development and integration testing. Treat it as not production-ready without additional security and operations work.',
  },
  {
    title: 'Unauthenticated client registration',
    copy: 'POST /oauth/client is public and has no administrator authentication. Do not expose it to untrusted users or the public internet.',
  },
  {
    title: 'Consent UI gap',
    copy: 'The backend redirects to /consent, but no endpoint lets that page retrieve the client name and requested scopes. POST /oauth/consent exists; a protected consent-details API is needed for a safe, complete UI.',
  },
  {
    title: 'Liveness-only health check',
    copy: 'GET /health confirms only that the process can respond. It does not check PostgreSQL or email service availability.',
  },
  {
    title: 'Signing keys come from files',
    copy: 'The RSA keypair loads from cert/private-key.pem and cert/public-key.pub at startup. Both must exist and stay stable across deployments. Do not deploy a development private key; OIDC_PRIVATE_KEY_BASE64 and OIDC_PUBLIC_KEY_BASE64 are not read.',
  },
  {
    title: 'Hardening middleware is absent',
    copy: 'No rate limiting, general security-header middleware, CORS policy or CSRF/origin protection is configured. Add and validate these before operating a public service, especially for cookie-authenticated state-changing requests.',
  },
  {
    title: 'Verification expiry mismatch',
    copy: 'The email-verification token is stored with a 20-minute expiry, while the verification email copy says 24 hours. Reconcile this before relying on the stated expiry.',
  },
  {
    title: 'Email and enumeration caveats',
    copy: 'Sign-up and password-reset email failures are logged and swallowed, so success does not guarantee delivery. POST /forget-password returns 404 for unknown emails, which reveals whether an account exists.',
  },
  {
    title: 'No refresh grant, UserInfo or revocation',
    copy: 'A refresh-token table and helper exist, but the token endpoint does not issue refresh tokens or accept the refresh-token grant. UserInfo and token revocation are not available.',
  },
]

const LOCAL_SETUP = `bun install
cp .env.example .env
docker compose up -d postgresdb
bun run db:migrate
bun run dev`

const PKCE_COMMAND = `node -e '
const c = require("node:crypto");
const verifier = c.randomBytes(32).toString("base64url");
const challenge = c.createHash("sha256")
  .update(verifier, "ascii")
  .digest("base64url");
console.log(JSON.stringify({ verifier, challenge }, null, 2));
'`

const TOKEN_RESPONSE = `{
  "access_token": "SIGNED_ACCESS_TOKEN",
  "token_type": "Bearer",
  "expires_in": 900,
  "scope": "openid profile",
  "id_token": "SIGNED_ID_TOKEN"
}`

function Callout({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warning'
  title: string
  children: ReactNode
}) {
  const Icon = tone === 'warning' ? CircleAlert : Info
  return (
    <div className={`docs-callout docs-callout--${tone}`}>
      <Icon size={17} strokeWidth={2} aria-hidden="true" />
      <div className="docs-callout__content">
        <p className="docs-callout__title">{title}</p>
        <div className="docs-callout__body">{children}</div>
      </div>
    </div>
  )
}

function SectionTitle({ index, id, title }: { index: string; id: string; title: string }) {
  return (
    <div className="docs-section__head">
      <span className="docs-section__index" aria-hidden="true">
        {index}
      </span>
      <h2 id={`${id}-title`}>{title}</h2>
    </div>
  )
}

export function DocsPage() {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = decodeURIComponent(hash.slice(1))
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [hash])

  return (
    <div className="landing-shell docs-shell">
      <a className="landing-skip" href="#main">
        Skip to content
      </a>
      <LandingHeader current="docs" />

      <main id="main">
        <header className="docs-hero">
          <div className="docs-hero__grid" aria-hidden="true" />
          <div className="landing-container docs-hero__inner">
            <div className="docs-hero__copy">
              <p className="docs-hero__eyebrow">
                <span>Reference</span>
                <i aria-hidden="true" />
                OAuth 2.0 · OpenID Connect
              </p>
              <h1>
                DinoAuth <span className="text-accent">documentation</span>.
              </h1>
              <p>
                DinoAuth is an OAuth 2.0 Authorization Code and OpenID Connect identity provider
                backed by PostgreSQL. This reference is derived from the current implementation:
                endpoints, token rules and limitations included.
              </p>
            </div>

            <aside className="docs-hero__card" aria-label="Hosted instance">
              <p className="docs-hero__card-label">Hosted issuer</p>
              <a className="docs-hero__issuer" href={ISSUER_URL} target="_blank" rel="noreferrer">
                <code>https://dinoapi.anshdaerrox.me</code>
                <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
              </a>
              <p className="docs-hero__card-note">
                API routes are mounted at the origin root. There is no /api prefix.
              </p>
              <div className="docs-hero__links">
                <a href={DISCOVERY_URL} target="_blank" rel="noreferrer">
                  Discovery
                  <ArrowUpRight size={11} strokeWidth={2} aria-hidden="true" />
                </a>
                <a href={JWKS_URL} target="_blank" rel="noreferrer">
                  JWKS
                  <ArrowUpRight size={11} strokeWidth={2} aria-hidden="true" />
                </a>
                <a href={HEALTH_URL} target="_blank" rel="noreferrer">
                  Health
                  <ArrowUpRight size={11} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </aside>
          </div>
        </header>

        <div className="landing-container docs-layout">
          <aside className="docs-toc">
            <nav aria-label="On this page">
              <p className="docs-toc__title">On this page</p>
              {TOC_GROUPS.map((group) => (
                <div className="docs-toc__group" key={group.label}>
                  <p className="docs-toc__group-label">{group.label}</p>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`}>
                          <span aria-hidden="true">{item.index}</span>
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          <div className="docs-content">
            <section className="docs-section" id="overview" aria-labelledby="overview-title">
              <SectionTitle index="01" id="overview" title="Overview" />
              <p className="docs-lede">
                The API exposes account management, session cookies, OAuth 2.0 Authorization Code
                with PKCE, and a focused OpenID Connect surface: discovery, JWKS and RS256-signed
                access and ID tokens.
              </p>

              <Callout tone="warning" title="Development and integration testing only">
                <p>
                  This project should not be treated as production-ready without additional
                  security and operations work. See{' '}
                  <a href="#limitations">Limitations</a> for the specific gaps.
                </p>
              </Callout>

              <h3>Stack</h3>
              <p>
                Node.js runtime with Bun for scripts and tests, Express 5, PostgreSQL with Drizzle
                ORM, Zod request validation, bcrypt password hashing, RSA / RS256 signing, and
                Resend for verification and password-reset email.
              </p>

              <h3>Response format</h3>
              <p>
                Most account and utility endpoints return a common JSON envelope. Validation errors
                return 400; other error statuses come from the API error type (for example 401,
                403, 404 or 409). Unknown paths and unsupported methods return 404. The token
                endpoint returns OAuth-style fields on success instead of this wrapper.
              </p>
              <CodeBlock
                title="Common response envelope"
                label="json"
                code={`{
  "success": true,
  "message": "Operation completed",
  "data": {}
}`}
              />
            </section>

            <section className="docs-section" id="endpoints" aria-labelledby="endpoints-title">
              <SectionTitle index="02" id="endpoints" title="Endpoint reference" />
              <p className="docs-lede">
                All routes are relative to the issuer origin. Account routes expect JSON unless
                noted otherwise.
              </p>

              <div
                className="docs-table-wrap"
                tabIndex={0}
                role="region"
                aria-label="Endpoint reference table"
              >
                <table className="docs-table">
                  <thead>
                    <tr>
                      <th scope="col">Method</th>
                      <th scope="col">Path</th>
                      <th scope="col">Access</th>
                      <th scope="col">Purpose</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ENDPOINTS.map((endpoint) => (
                      <tr key={`${endpoint.method} ${endpoint.path}`}>
                        <td>
                          <span className="docs-method" data-method={endpoint.method}>
                            {endpoint.method}
                          </span>
                        </td>
                        <td>
                          <code className="docs-path">{endpoint.path}</code>
                        </td>
                        <td className="docs-table__muted">{endpoint.access}</td>
                        <td>{endpoint.purpose}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="docs-facts">
                <div>
                  <span className="docs-facts__label">Sign-up fields</span>
                  <p>
                    <code>name</code> 2–50 chars · <code>email</code> valid, normalized to
                    lowercase · <code>password</code> 8+ chars with lowercase, uppercase, digit and
                    one of <code>@$!%*?&amp;</code> · <code>dob</code> ISO{' '}
                    <code>YYYY-MM-DD</code>, not in the future.
                  </p>
                </div>
                <div>
                  <span className="docs-facts__label">Public profile fields</span>
                  <p>
                    <code>GET /me</code> returns <code>publicId</code>, <code>username</code>,{' '}
                    <code>email</code>, <code>dob</code>, <code>createdAt</code> and{' '}
                    <code>updatedAt</code>.
                  </p>
                </div>
              </div>
            </section>

            <section className="docs-section" id="clients" aria-labelledby="clients-title">
              <SectionTitle index="03" id="clients" title="Client registration" />
              <p className="docs-lede">
                <code>POST /oauth/client</code> registers one client and one exact redirect URI.
                It is a development-only endpoint with no authentication or administrator
                authorization — do not expose it publicly.
              </p>

              <div className="docs-table-wrap" tabIndex={0} role="region" aria-label="Client registration fields">
                <table className="docs-table docs-table--compact">
                  <thead>
                    <tr>
                      <th scope="col">Field</th>
                      <th scope="col">Rules</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CLIENT_RULES.map((rule) => (
                      <tr key={rule.field}>
                        <td>
                          <code className="docs-path">{rule.field}</code>
                        </td>
                        <td>{rule.rule}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <CodeBlock
                title="Register a client"
                label="application/json"
                code={`curl -X POST ${ISSUER_URL}/oauth/client \\
  -H 'Content-Type: application/json' \\
  -d '{
    "client_name": "Example Application",
    "client_type": "public",
    "redirect_uri": "https://app.example/callback",
    "scope": "openid profile email"
  }'`}
              />

              <div className="docs-split">
                <div className="docs-mini-card">
                  <p className="docs-mini-card__label">Public client</p>
                  <p>
                    Receives <code>clientSecret: null</code>. Must use PKCE S256; no client secret
                    is issued.
                  </p>
                </div>
                <div className="docs-mini-card">
                  <p className="docs-mini-card__label">Confidential client</p>
                  <p>
                    Receives a generated <code>clientSecret</code> once at registration. Only its
                    hash is stored. Token exchange authenticates with HTTP Basic.
                  </p>
                </div>
              </div>

              <p>
                The success response wraps <code>clientId</code>, <code>clientName</code>,{' '}
                <code>clientType</code> and <code>clientSecret</code> in <code>data</code>.
              </p>
            </section>

            <section className="docs-section" id="authorization" aria-labelledby="authorization-title">
              <SectionTitle index="04" id="authorization" title="Authorization request" />
              <p className="docs-lede">
                <code>GET /oauth/authorize</code> starts the Authorization Code flow. DinoAuth
                validates that the client is active, the redirect URI exactly matches a registered
                URI and every requested scope is allowed for that client. <code>openid</code> is
                required.
              </p>

              <div
                className="docs-table-wrap"
                tabIndex={0}
                role="region"
                aria-label="Authorization request parameters"
              >
                <table className="docs-table docs-table--compact">
                  <thead>
                    <tr>
                      <th scope="col">Parameter</th>
                      <th scope="col">Rules</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AUTHORIZE_PARAMS.map((param) => (
                      <tr key={param.name}>
                        <td>
                          <code className="docs-path">{param.name}</code>
                        </td>
                        <td>{param.rule}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3>Branching behavior</h3>
              <ol className="docs-branch">
                <li>
                  <strong>No valid IdP session.</strong> DinoAuth stores a short-lived resume
                  request, sets an HttpOnly <code>resume_session</code> cookie, and redirects to{' '}
                  <code>FRONTEND_URL/sign-in</code>. After sign-in, the browser returns to{' '}
                  <code>/oauth/authorize</code> with the saved parameters.
                </li>
                <li>
                  <strong>All requested scopes already granted.</strong> DinoAuth creates a
                  single-use authorization code that expires after 1 minute and redirects to the
                  callback with <code>code</code> and the original <code>state</code>. Consent is
                  skipped.
                </li>
                <li>
                  <strong>Otherwise.</strong> DinoAuth stores a short-lived consent transaction,
                  sets an HttpOnly <code>consent_transaction</code> cookie, and redirects to{' '}
                  <code>FRONTEND_URL/consent</code>.
                </li>
              </ol>

              <CodeBlock title="Generate a PKCE pair" label="node" code={PKCE_COMMAND} />
            </section>

            <section className="docs-section" id="consent" aria-labelledby="consent-title">
              <SectionTitle index="05" id="consent" title="Consent and sessions" />
              <p className="docs-lede">
                Sessions are cookie-backed and separate from the short-lived OAuth transactions
                that carry a pending request through sign-in and consent.
              </p>

              <h3>Sign-in and session cookies</h3>
              <p>
                Successful sign-in requires a verified account and creates an HttpOnly{' '}
                <code>idp_session</code> cookie valid for 24 hours, with <code>SameSite=Lax</code>
                , path <code>/</code>, and <code>Secure</code> when <code>NODE_ENV=production</code>
                . <code>POST /logout</code> requires a valid session, deletes it and clears the
                cookie. <code>GET /me</code> returns 401 for a missing or expired session and 403
                for an unverified account.
              </p>

              <h3>Consent decision</h3>
              <p>
                <code>POST /oauth/consent</code> requires both a valid <code>idp_session</code> and
                the <code>consent_transaction</code> cookie. The transaction is consumed once.
              </p>
              <ul className="docs-list">
                <li>
                  <strong>Approval</strong> sends <code>approved: true</code> with{' '}
                  <code>approved_scopes</code>. At least one scope is required, <code>openid</code>{' '}
                  must be included, and every submitted scope must exist in both the stored request
                  and the client&apos;s allowed scopes. The transaction, grant upsert and code
                  creation run in one database transaction; failed approvals roll back so a valid
                  retry can occur. The resulting code expires after 5 minutes.
                </li>
                <li>
                  <strong>Denial</strong> sends <code>approved: false</code> with an empty{' '}
                  <code>approved_scopes</code> array and returns <code>error=access_denied</code>{' '}
                  plus the original <code>state</code> to the callback.
                </li>
              </ul>

              <Callout tone="warning" title="Frontend integration gap">
                <p>
                  There is no GET endpoint for the consent UI to retrieve the requesting
                  client&apos;s name or requested scopes. A protected details endpoint bound to the
                  signed-in user and consent transaction is needed before a complete consent UI can
                  safely display the decision.
                </p>
              </Callout>
            </section>

            <section
              className="docs-section"
              id="token-exchange"
              aria-labelledby="token-exchange-title"
            >
              <SectionTitle index="06" id="token-exchange" title="Token exchange" />
              <p className="docs-lede">
                <code>POST /oauth/token</code> exchanges an authorization code for tokens. JSON and{' '}
                <code>application/x-www-form-urlencoded</code> request bodies are both accepted.
              </p>

              <div
                className="docs-table-wrap"
                tabIndex={0}
                role="region"
                aria-label="Token request fields"
              >
                <table className="docs-table docs-table--compact">
                  <thead>
                    <tr>
                      <th scope="col">Field</th>
                      <th scope="col">Rules</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TOKEN_PARAMS.map((param) => (
                      <tr key={param.field}>
                        <td>
                          <code className="docs-path">{param.field}</code>
                        </td>
                        <td>{param.rule}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <CodeBlock
                title="Public client exchange"
                label="form encoded"
                code={`curl -X POST ${ISSUER_URL}/oauth/token \\
  -H 'Content-Type: application/x-www-form-urlencoded' \\
  --data-urlencode 'grant_type=authorization_code' \\
  --data-urlencode 'client_id=CLIENT_ID' \\
  --data-urlencode 'code=AUTHORIZATION_CODE' \\
  --data-urlencode 'redirect_uri=https://app.example/callback' \\
  --data-urlencode 'code_verifier=ORIGINAL_PKCE_VERIFIER'`}
              />

              <CodeBlock
                title="Confidential client exchange"
                label="HTTP Basic"
                code={`curl -X POST ${ISSUER_URL}/oauth/token \\
  -u 'CLIENT_ID:CLIENT_SECRET' \\
  -H 'Content-Type: application/x-www-form-urlencoded' \\
  --data-urlencode 'grant_type=authorization_code' \\
  --data-urlencode 'code=AUTHORIZATION_CODE' \\
  --data-urlencode 'redirect_uri=https://app.example/callback' \\
  --data-urlencode 'code_verifier=ORIGINAL_PKCE_VERIFIER'`}
              />

              <CodeBlock title="Token response" label="200 OK · no-store" code={TOKEN_RESPONSE} />
              <p>
                Token responses include <code>Cache-Control: no-store</code> and{' '}
                <code>Pragma: no-cache</code>. Only the <code>authorization_code</code> grant is
                implemented.
              </p>
            </section>

            <section className="docs-section" id="tokens" aria-labelledby="tokens-title">
              <SectionTitle index="07" id="tokens" title="Tokens, keys and lifetimes" />
              <p className="docs-lede">
                Access and ID tokens are signed with RSA / RS256. Discovery advertises Authorization
                Code, S256 and RS256 support.
              </p>

              <h3>Access token</h3>
              <p>
                Expires after 15 minutes (<code>expires_in: 900</code>). Issuer is{' '}
                <code>OIDC_ISSUER</code>; subject is the user&apos;s public ID; audience is{' '}
                <code>OIDC_ACCESS_TOKEN_AUDIENCE</code> when set, otherwise the issuer origin.
                Claims include client ID and scope. Token responses contain{' '}
                <code>access_token</code>, <code>token_type: Bearer</code>,{' '}
                <code>expires_in</code>, <code>scope</code> and <code>id_token</code>.
              </p>

              <h3>ID token</h3>
              <p>
                Expires after 5 minutes, uses the client ID as audience, and includes the
                authorization <code>nonce</code> when one was supplied.
              </p>

              <h3>Public signing keys</h3>
              <p>
                <code>GET /.well-known/jwks.json</code> returns the public RSA signing key only,
                with a <code>kid</code> matching the key ID in access-token and ID-token headers.
                The response is publicly cacheable for 5 minutes. Never publish the private signing
                key.
              </p>

              <div
                className="docs-table-wrap"
                tabIndex={0}
                role="region"
                aria-label="Token and transaction lifetimes"
              >
                <table className="docs-table docs-table--compact">
                  <thead>
                    <tr>
                      <th scope="col">Artifact</th>
                      <th scope="col">Lifetime</th>
                      <th scope="col">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LIFETIMES.map((row) => (
                      <tr key={row.item}>
                        <td>{row.item}</td>
                        <td>
                          <strong className="docs-lifetime">{row.lifetime}</strong>
                        </td>
                        <td className="docs-table__muted">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="docs-section" id="limitations" aria-labelledby="limitations-title">
              <SectionTitle index="08" id="limitations" title="Limitations" />
              <p className="docs-lede">
                These boundaries come directly from the current source. Review them before any
                public deployment.
              </p>

              <ol className="docs-limits">
                {LIMITATIONS.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong>
                    <p>{item.copy}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section
              className="docs-section"
              id="local-development"
              aria-labelledby="local-development-title"
            >
              <SectionTitle index="09" id="local-development" title="Local development" />
              <p className="docs-lede">
                Run the identity provider locally with Bun, Node.js, PostgreSQL and an RSA keypair.
              </p>

              <h3>Requirements</h3>
              <ul className="docs-list">
                <li>Bun and Node.js installed.</li>
                <li>
                  Docker Compose (for the included local PostgreSQL service) or another PostgreSQL
                  instance. The included Compose database uses fixed <code>postgres</code> /{' '}
                  <code>postgres</code> credentials and database name <code>OIDC</code>.
                </li>
                <li>
                  RSA key files at <code>cert/private-key.pem</code> and{' '}
                  <code>cert/public-key.pub</code>. The <code>key-gen.sh</code> script can generate
                  them — inspect it first because it overwrites files with those names.
                </li>
              </ul>

              <CodeBlock title="Install, migrate and run" label="shell" code={LOCAL_SETUP} />
              <p>
                Edit <code>.env</code> for your machine; never commit it or paste secret values into
                issues. The example file sets <code>PORT=4000</code>; if <code>PORT</code> is
                omitted, the server entry point defaults to 3000. For a compiled run, use{' '}
                <code>bun run build</code> then <code>bun run start</code>.
              </p>

              <h3>Key environment variables</h3>
              <ul className="docs-list">
                <li>
                  <code>DATABASE_URL</code> — required PostgreSQL connection URL.
                </li>
                <li>
                  <code>OIDC_ISSUER</code> — canonical public IdP origin (no path suffix). Discovery
                  metadata and token <code>iss</code> claims must agree.
                </li>
                <li>
                  <code>OIDC_ACCESS_TOKEN_AUDIENCE</code> — access-token audience; defaults to the
                  issuer URL when absent.
                </li>
                <li>
                  <code>FRONTEND_URL</code> — frontend origin used for sign-in, consent, and
                  verification/reset links.
                </li>
                <li>
                  <code>NODE_ENV</code> — set to <code>production</code> to enable the{' '}
                  <code>Secure</code> cookie attribute.
                </li>
                <li>
                  <code>RESEND_API</code>, <code>RESEND_FROM</code> — Resend credentials for real
                  email delivery.
                </li>
              </ul>

              <h3>Tests</h3>
              <p>
                The Bun suite requires a separate PostgreSQL database whose name contains a
                delimited <code>test</code> segment; it refuses to run without{' '}
                <code>TEST_DATABASE_URL</code>. Email calls are mocked through an in-memory outbox.
                Migrate the test database before running <code>bun run test</code>, and never point{' '}
                <code>TEST_DATABASE_URL</code> at a development or production database.
              </p>
            </section>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}
