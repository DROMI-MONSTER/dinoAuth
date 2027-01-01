import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, Check, LockKeyhole } from 'lucide-react'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'
import {
  DEMO_ACCOUNT,
  DEMO_AUTH_CODE_SHORT,
  DEMO_CALLBACK_URI,
  DEMO_CLIENT_ID,
  DEMO_ISSUER,
  DEMO_SCOPES,
  DEMO_STATE,
  DEMO_SUBJECT,
  type DemoStage,
} from './oidcDemoData'

export interface FlowScreenActions {
  /** Pause automatic playback and switch to manual control without changing stage. */
  onTakeover: () => void
  /** Manual step 0 → 1. */
  onContinue: () => void
  /** Manual step 1 → 2 after the demo sign-in form validates. */
  onAuthenticated: () => void
  /** Manual step 2 → 3 when illustrative consent is approved. */
  onApprove: () => void
}

interface ScreenProps {
  stage: DemoStage
  actions: FlowScreenActions
}

function AcmeBrand() {
  return (
    <span className="flow-brand flow-brand--acme">
      <span className="flow-brand__mark" aria-hidden="true">
        A
      </span>
      <span>Acme</span>
    </span>
  )
}

function DinoBrand() {
  return (
    <span className="flow-brand">
      <DinoAuthMark className="flow-brand__mark" />
      <span>DinoAuth</span>
    </span>
  )
}

function AcmeAppbar({ right }: { right: ReactNode }) {
  return (
    <div className="flow-appbar">
      <AcmeBrand />
      {right}
    </div>
  )
}

function DinoAppbar({ meta }: { meta: string }) {
  return (
    <div className="flow-appbar">
      <DinoBrand />
      <span className="flow-brand__meta">{meta}</span>
    </div>
  )
}

/* ------------------------------------------------------------------ Acme */

function AcmeSignInScreen({ stage, actions }: ScreenProps) {
  const isRequest = stage.id === 'request'
  return (
    <div className="flow-screen" data-screen="acme-sign-in">
      <AcmeAppbar right={<span className="flow-brand__meta">Client · {DEMO_CLIENT_ID}</span>} />
      <div className="flow-view flow-view--center acme-signin">
        <span className="acme-signin__mark" aria-hidden="true">
          A
        </span>
        <p className="acme-signin__title">Sign in to Acme</p>
        <p className="acme-signin__sub">Use your DinoAuth account to continue to your Acme workspace.</p>
        <button
          type="button"
          className="acme-signin__button"
          disabled={!isRequest}
          onClick={() => {
            actions.onTakeover()
            actions.onContinue()
          }}
        >
          <DinoAuthMark className="acme-signin__dino" />
          {isRequest ? 'Continue with DinoAuth' : 'Waiting for DinoAuth…'}
        </button>
        <p className="acme-signin__fineprint">
          <i aria-hidden="true" />
          {isRequest
            ? 'PKCE S256 · verifier kept on this client'
            : 'Browser redirected to id.dinoauth.example'}
        </p>
      </div>
    </div>
  )
}

function AcmeCallbackScreen({ mode }: { mode: 'code' | 'exchange' }) {
  if (mode === 'code') {
    return (
      <div className="flow-screen" data-screen="acme-callback">
        <AcmeAppbar right={<span className="flow-brand__meta">Callback</span>} />
        <div className="flow-view flow-view--center acme-callback">
          <span className="flow-status-icon flow-status-icon--accent" aria-hidden="true">
            <Check size={18} strokeWidth={2.4} />
          </span>
          <p className="flow-kicker">Redirect received</p>
          <p className="flow-title">Authorization code received</p>
          <p className="flow-text">
            Acme checks that <code>state</code> matches the request it started, then prepares the
            back-channel exchange.
          </p>
          <div className="flow-chips">
            <span className="flow-chip-data">
              <small>code</small>
              <code>{DEMO_AUTH_CODE_SHORT}</code>
            </span>
            <span className="flow-chip-data">
              <small>state</small>
              <code>{DEMO_STATE}</code>
            </span>
          </div>
          <p className="flow-fine">Single-use code · expires 5 minutes after consent</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flow-screen" data-screen="acme-exchange">
      <AcmeAppbar right={<span className="flow-brand__meta">Callback</span>} />
      <div className="flow-view flow-view--center acme-exchange">
        <span className="flow-status-icon" aria-hidden="true">
          <LockKeyhole size={18} strokeWidth={2.1} />
        </span>
        <p className="flow-kicker">Back-channel exchange</p>
        <p className="flow-title">Exchanging code for tokens</p>
        <p className="flow-text">
          Acme posts the code, exact redirect URI and its private PKCE verifier directly to
          DinoAuth.
        </p>
        <ul className="acme-exchange__steps">
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <code>POST /oauth/token</code>
          </li>
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            PKCE S256 verified
          </li>
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            Signed tokens received
          </li>
        </ul>
        <p className="flow-fine">Tokens arrive over the back channel, never the redirect</p>
      </div>
    </div>
  )
}

function AcmeAccountScreen() {
  return (
    <div className="flow-screen" data-screen="acme-account">
      <AcmeAppbar
        right={
          <span className="acme-user">
            <span className="flow-avatar flow-avatar--sm" aria-hidden="true">
              {DEMO_ACCOUNT.initials}
            </span>
            <span>{DEMO_ACCOUNT.name}</span>
          </span>
        }
      />
      <div className="flow-view flow-view--start acme-account">
        <p className="acme-account__kicker">
          <Check size={12} strokeWidth={2.6} aria-hidden="true" />
          Signed in with DinoAuth
        </p>
        <p className="acme-account__title">Welcome back, Maya</p>
        <p className="acme-account__sub">Your Acme account is connected to DinoAuth.</p>

        <section className="acme-identity" aria-label="Verified identity">
          <div className="acme-identity__head">
            <span>Verified identity</span>
            <span className="flow-pill flow-pill--lime">ID token</span>
          </div>
          <dl className="acme-identity__rows">
            <div>
              <dt>Name</dt>
              <dd>{DEMO_ACCOUNT.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{DEMO_ACCOUNT.email}</dd>
            </div>
            <div>
              <dt>Subject</dt>
              <dd className="is-mono">{DEMO_SUBJECT}</dd>
            </div>
          </dl>
        </section>

        <div className="acme-tokens">
          <section className="acme-token" aria-label="ID token">
            <span className="acme-token__label">ID token</span>
            <span className="acme-token__value">RS256 · 5 min</span>
            <span className="acme-token__meta">aud {DEMO_CLIENT_ID}</span>
          </section>
          <section className="acme-token" aria-label="Access token">
            <span className="acme-token__label">Access token</span>
            <span className="acme-token__value">RS256 · 15 min</span>
            <span className="acme-token__meta">Bearer · scope {DEMO_SCOPES.join(' ')}</span>
          </section>
        </div>

        <p className="acme-account__issuer">
          <span>iss</span>
          <code>{DEMO_ISSUER}</code>
        </p>
      </div>
    </div>
  )
}

export function ClientScreen({ stage, actions }: ScreenProps) {
  if (stage.id === 'verified') return <AcmeAccountScreen />
  if (stage.id === 'code' || stage.id === 'exchange') {
    return <AcmeCallbackScreen mode={stage.id} />
  }
  return <AcmeSignInScreen stage={stage} actions={actions} />
}

/* -------------------------------------------------------------- DinoAuth */

function IdpAuthorizeScreen() {
  return (
    <div className="flow-screen" data-screen="idp-authorize">
      <DinoAppbar meta="Authorize endpoint" />
      <div className="flow-view flow-view--start idp-endpoint">
        <p className="flow-kicker">Authorization endpoint</p>
        <div className="idp-route">
          <span className="flow-method" data-method="GET">
            GET
          </span>
          <code>/oauth/authorize</code>
        </div>
        <p className="flow-title flow-title--sm">Validating Acme&apos;s request</p>
        <ul className="idp-checks">
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>
              client <code>{DEMO_CLIENT_ID}</code> is active
            </span>
          </li>
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>
              <code>redirect_uri</code> matches exactly
            </span>
          </li>
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>
              scope <code>{DEMO_SCOPES.join(' ')}</code> is allowed
            </span>
          </li>
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>
              <code>code_challenge_method=S256</code>
            </span>
          </li>
        </ul>
        <p className="flow-fine">No DinoAuth session yet → redirect to sign-in</p>
      </div>
    </div>
  )
}

function IdpSignInScreen({ actions }: { actions: FlowScreenActions }) {
  const [email, setEmail] = useState<string>(DEMO_ACCOUNT.email)
  const [password, setPassword] = useState<string>(DEMO_ACCOUNT.password)
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    actions.onTakeover()
    const cleanEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Use at least 8 characters for the demo password.')
      return
    }
    setError('')
    actions.onAuthenticated()
  }

  return (
    <div className="flow-screen" data-screen="idp-sign-in">
      <DinoAppbar meta="Sign in" />
      <div className="flow-view flow-view--start idp-auth">
        <p className="flow-kicker">DinoAuth identity</p>
        <p className="flow-title flow-title--sm">
          Sign in to continue to <span className="idp-accent">Acme</span>
        </p>
        <p className="flow-text flow-text--tight">One account for every application you connect.</p>

        <form className="idp-form" onSubmit={handleSubmit} onFocus={actions.onTakeover} noValidate>
          <label className="idp-field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              inputMode="email"
              autoComplete="off"
              spellCheck={false}
              value={email}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'demo-signin-error' : undefined}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="idp-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="off"
              value={password}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'demo-signin-error' : undefined}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error ? (
            <p className="idp-form__error" id="demo-signin-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="idp-submit">
            Sign in
            <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </form>
        <p className="flow-fine">Demo credentials are prefilled. Nothing is sent or stored.</p>
      </div>
    </div>
  )
}

function IdpConsentScreen({ actions }: { actions: FlowScreenActions }) {
  const [denied, setDenied] = useState(false)

  return (
    <div className="flow-screen" data-screen="idp-consent">
      <DinoAppbar meta="Consent" />
      <div className="flow-view flow-view--start idp-consent">
        <p className="flow-kicker">First-time consent</p>
        <p className="flow-title flow-title--sm">
          Allow <span className="idp-accent">Acme</span> to access your account?
        </p>
        <div className="idp-account">
          <span className="flow-avatar" aria-hidden="true">
            {DEMO_ACCOUNT.initials}
          </span>
          <span className="idp-account__text">
            <strong>{DEMO_ACCOUNT.name}</strong>
            <small>{DEMO_ACCOUNT.email}</small>
          </span>
        </div>

        <ul className="idp-scopes" aria-label="Requested scopes">
          <li>
            <code>openid</code>
            <span>Confirm your identity</span>
            <em>Required</em>
          </li>
          <li>
            <code>profile</code>
            <span>Name and basic profile</span>
          </li>
          <li>
            <code>email</code>
            <span>Email address</span>
          </li>
        </ul>

        {denied ? (
          <p className="idp-consent__denied" role="status">
            Access denied. In a real flow DinoAuth would return <code>error=access_denied</code> and
            the original <code>state</code> to Acme.
          </p>
        ) : null}

        <div className="idp-consent__actions">
          <button
            type="button"
            className="idp-submit"
            onClick={() => {
              actions.onTakeover()
              actions.onApprove()
            }}
          >
            Allow access
            <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="idp-deny"
            onClick={() => {
              actions.onTakeover()
              setDenied(true)
            }}
          >
            Deny
          </button>
        </div>

        <p className="flow-fine">
          Illustrative step: consent is skipped when these scopes are already granted. The real{' '}
          <code>/consent</code> UI still needs a protected details endpoint.
        </p>
      </div>
    </div>
  )
}

function IdpRedirectScreen() {
  return (
    <div className="flow-screen" data-screen="idp-redirect">
      <DinoAppbar meta="Authorize endpoint" />
      <div className="flow-view flow-view--center idp-redirect">
        <span className="flow-status-icon flow-status-icon--lime" aria-hidden="true">
          <Check size={18} strokeWidth={2.4} />
        </span>
        <p className="flow-kicker">Consent recorded</p>
        <p className="flow-title">Redirecting to Acme…</p>
        <p className="flow-text">
          DinoAuth is sending the browser back to Acme&apos;s registered callback with a single-use
          authorization code.
        </p>
        <div className="flow-snippet">
          <span>Location</span>
          <code>
            302 {DEMO_CALLBACK_URI}?code={DEMO_AUTH_CODE_SHORT}&amp;state={DEMO_STATE}
          </code>
        </div>
      </div>
    </div>
  )
}

function IdpTokenScreen() {
  return (
    <div className="flow-screen" data-screen="idp-token">
      <DinoAppbar meta="Token endpoint" />
      <div className="flow-view flow-view--start idp-token">
        <p className="flow-kicker">Token endpoint</p>
        <div className="idp-route idp-route--split">
          <span className="idp-route__pair">
            <span className="flow-method" data-method="POST">
              POST
            </span>
            <code>/oauth/token</code>
          </span>
          <span className="flow-pill flow-pill--lime">200 OK</span>
        </div>
        <ul className="idp-checks idp-checks--compact">
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>
              <code>authorization_code</code> grant · code consumed once
            </span>
          </li>
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>
              exact <code>redirect_uri</code> match
            </span>
          </li>
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>
              PKCE <code>S256</code> verified with <code>code_verifier</code>
            </span>
          </li>
          <li>
            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>access and ID tokens signed with RS256</span>
          </li>
        </ul>
        <div className="flow-json" aria-label="Token response fields">
          <div>
            <span>&quot;access_token&quot;</span>: <b>&quot;eyJ…&quot;</b>,
          </div>
          <div>
            <span>&quot;token_type&quot;</span>: <b>&quot;Bearer&quot;</b>,
          </div>
          <div>
            <span>&quot;expires_in&quot;</span>: <b>900</b>,
          </div>
          <div>
            <span>&quot;scope&quot;</span>: <b>&quot;{DEMO_SCOPES.join(' ')}&quot;</b>,
          </div>
          <div>
            <span>&quot;id_token&quot;</span>: <b>&quot;eyJ…&quot;</b>
          </div>
        </div>
        <p className="flow-fine">Cache-Control: no-store · Pragma: no-cache</p>
      </div>
    </div>
  )
}

function IdpCompleteScreen() {
  return (
    <div className="flow-screen" data-screen="idp-complete">
      <DinoAppbar meta="Session" />
      <div className="flow-view flow-view--center idp-complete">
        <span className="flow-status-icon flow-status-icon--lime" aria-hidden="true">
          <Check size={18} strokeWidth={2.4} />
        </span>
        <p className="flow-kicker">Authorization complete</p>
        <p className="flow-title">Tokens issued to Acme</p>
        <dl className="idp-facts">
          <div>
            <dt>idp_session</dt>
            <dd>Active · HttpOnly · 24h</dd>
          </div>
          <div>
            <dt>Consent grant</dt>
            <dd>{DEMO_SCOPES.join(' ')}</dd>
          </div>
          <div>
            <dt>Authorization code</dt>
            <dd>Consumed · single use</dd>
          </div>
          <div>
            <dt>Signing key</dt>
            <dd>RS256 · public key in JWKS</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

export function IdpScreen({ stage, actions }: ScreenProps) {
  switch (stage.id) {
    case 'request':
      return <IdpAuthorizeScreen />
    case 'authenticate':
      return <IdpSignInScreen actions={actions} />
    case 'consent':
      return <IdpConsentScreen actions={actions} />
    case 'code':
      return <IdpRedirectScreen />
    case 'exchange':
      return <IdpTokenScreen />
    default:
      return <IdpCompleteScreen />
  }
}
