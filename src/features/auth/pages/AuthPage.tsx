import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Moon, ShieldCheck, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'
import './AuthPage.css'

type AuthMode = 'sign-in' | 'sign-up'
type Theme = 'light' | 'dark'
type Notice = { kind: 'error' | 'success'; message: string }

type AuthPageProps = {
  mode: AuthMode
}

export function AuthPage({ mode }: AuthPageProps) {
  const isSignUp = mode === 'sign-up'
  const [theme, setTheme] = useState<Theme>('light')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)
    setSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const password = String(formData.get('password') ?? '')

    if (isSignUp && password !== formData.get('confirmPassword')) {
      setNotice({ kind: 'error', message: 'Your passwords do not match.' })
      setSubmitting(false)
      return
    }

    const body = isSignUp
      ? {
          name: String(formData.get('name') ?? '').trim(),
          email: String(formData.get('email') ?? ''),
          password,
          dob: String(formData.get('dob') ?? ''),
        }
      : {
          email: String(formData.get('email') ?? ''),
          password,
        }

    try {
        const response = await fetch(`https://dinoapi.anshdaerrox.me/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      })

      const redirectTarget = response.headers.get('x-dinoauth-redirect')
      if (redirectTarget) {
        window.location.assign(new URL(redirectTarget, response.url).toString())
        return
      }

      if (response.redirected) {
        window.location.assign(response.url)
        return
      }

      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        throw new Error('The server returned an unreadable response. Please try again.')
      }

      const responseMessage = getResponseMessage(payload)
      if (!response.ok) {
        throw new Error(responseMessage || `Request failed (${response.status}).`)
      }

      const message = isSignUp
        ? 'Your account was created. Follow the verification link when you receive it to activate sign-in.'
        : responseMessage || 'Signed in.'

      setNotice({ kind: 'success', message })
    } catch (error) {
      setNotice({
        kind: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'We could not complete the request. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-shell" data-theme={theme}>
      <a className="auth-skip-link" href="#auth-form">
        Skip to form
      </a>

      <header className="auth-header">
        <Link className="auth-brand" to="/" aria-label="DinoAuth home">
          <DinoAuthMark className="auth-brand__mark" />
          <span>DinoAuth</span>
        </Link>
        <button
          className="auth-theme-toggle"
          type="button"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? (
            <Sun size={18} aria-hidden="true" />
          ) : (
            <Moon size={18} aria-hidden="true" />
          )}
        </button>
      </header>

      <main className="auth-frame">
        <div className="auth-panel">
          <section className="auth-intro" aria-labelledby="auth-title">
            <span className="auth-intro__badge">
              <ShieldCheck size={15} aria-hidden="true" />
              Secure account access
            </span>
            <h1 id="auth-title">
              {isSignUp ? 'Make yourself at home.' : 'Welcome back.'}
            </h1>
            <p>
              {isSignUp
                ? 'Create your DinoAuth account to get started.'
                : 'Sign in to continue with DinoAuth.'}
            </p>
          </section>

          <form
            className="auth-form"
            id="auth-form"
            onSubmit={handleSubmit}
          >
            <div className="auth-fields">
              {isSignUp && (
                <label className="auth-field" htmlFor="auth-name">
                  <span>Your name</span>
                  <input
                    autoComplete="name"
                    id="auth-name"
                    maxLength={50}
                    minLength={2}
                    name="name"
                    placeholder="Alex Morgan"
                    required
                  />
                </label>
              )}

              {isSignUp && (
                <label className="auth-field" htmlFor="auth-dob">
                  <span>Date of birth</span>
                  <input
                    autoComplete="bday"
                    id="auth-dob"
                    max={getLocalDate()}
                    name="dob"
                    required
                    type="date"
                  />
                </label>
              )}

              <label className="auth-field auth-field--wide" htmlFor="auth-email">
                <span>Email address</span>
                <input
                  autoComplete="email"
                  id="auth-email"
                  maxLength={322}
                  name="email"
                  placeholder="you@example.com"
                  required
                  type="email"
                />
              </label>

              <label className="auth-field auth-field--wide" htmlFor="auth-password">
                <span>Password</span>
                <span className="auth-password-input">
                  <input
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                    aria-describedby={isSignUp ? 'password-requirements' : undefined}
                    id="auth-password"
                    minLength={8}
                    name="password"
                    pattern={
                      isSignUp
                        ? '(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&]).{8,}'
                        : undefined
                    }
                    required
                    type={showPassword ? 'text' : 'password'}
                  />
                  <button
                    className="auth-password-toggle"
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                </span>
                {isSignUp && (
                  <small id="password-requirements">
                    At least 8 characters, including upper- and lowercase
                    letters, a number, and one of @$!%*?&.
                  </small>
                )}
              </label>

              {isSignUp && (
                <label
                  className="auth-field auth-field--wide"
                  htmlFor="auth-confirm-password"
                >
                  <span>Confirm password</span>
                  <input
                    autoComplete="new-password"
                    id="auth-confirm-password"
                    minLength={8}
                    name="confirmPassword"
                    required
                    type={showPassword ? 'text' : 'password'}
                  />
                </label>
              )}
            </div>

            <aside className="auth-submit-panel">
              <span className="auth-submit-panel__mark" aria-hidden="true">
                <ShieldCheck size={23} strokeWidth={1.8} />
              </span>
              <div>
                <h2>{isSignUp ? 'Your account starts here.' : 'You’re in control.'}</h2>
                <p>
                  {isSignUp
                    ? 'Your details stay protected.'
                    : 'Your sign-in is protected with secure sessions.'}
                </p>
              </div>
              <button className="auth-submit-button" disabled={submitting} type="submit">
                {submitting
                  ? 'Please wait…'
                  : isSignUp
                    ? 'Create account'
                    : 'Log in'}
              </button>
            </aside>

            {notice && (
              <p
                className={`auth-notice auth-notice--${notice.kind}`}
                role={notice.kind === 'error' ? 'alert' : 'status'}
                aria-live={notice.kind === 'error' ? 'assertive' : 'polite'}
              >
                {notice.message}
              </p>
            )}
          </form>

          <footer className="auth-footer">
            {isSignUp ? (
              <p>
                Already have an account? <Link to="/sign-in">Log in</Link>
              </p>
            ) : (
              <p>
                New to DinoAuth? <Link to="/sign-up">Create an account</Link>
              </p>
            )}
            <Link className="auth-footer__home" to="/">
              Back to DinoAuth
            </Link>
          </footer>
        </div>
      </main>
      <p className="auth-legal">OAuth 2.0 and OpenID Connect, built for trust.</p>
    </div>
  )
}

function getLocalDate() {
  const now = new Date()
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return localDate.toISOString().slice(0, 10)
}

function getResponseMessage(payload: unknown) {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    typeof payload.message === 'string'
  ) {
    return payload.message
  }
}
