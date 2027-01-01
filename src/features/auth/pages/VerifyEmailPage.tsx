import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useParams } from 'react-router-dom'
import { ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'
import { useTheme } from '../../../shared/theme/ThemeProvider'
import './VerifyEmailPage.css'

type VerifyStatus = 'idle' | 'pending' | 'success' | 'error'

type Notice = { kind: 'error' | 'success'; message: string }

export function VerifyEmailPage() {
  const { theme } = useTheme()
  const { token } = useParams<{ token: string }>()
  const [status, setStatus] = useState<VerifyStatus>('idle')
  const [notice, setNotice] = useState<Notice | null>(null)

  useEffect(() => {
    if (!token) {
      setNotice({
        kind: 'error',
        message: 'No verification token was provided.',
      })
      return
    }
    void handleVerify(token)
  }, [token])

  async function handleVerify(tokenValue: string) {
    setStatus('pending')
    setNotice(null)

    try {
      const response = await fetch(
        `https://dinoapi.anshdaerrox.me/verify-email/${encodeURIComponent(tokenValue)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }
      )

      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        throw new Error('The server returned an unreadable response. Please try again.')
      }

      const responseMessage = getResponseMessage(payload)

      if (!response.ok) {
        setStatus('error')
        setNotice({
          kind: 'error',
          message: responseMessage || `Verification failed (${response.status}).`,
        })
        return
      }

      setStatus('success')
      setNotice({
        kind: 'success',
        message:
          responseMessage || 'Your email has been verified. You can now sign in.',
      })
    } catch (error) {
      setStatus('error')
      setNotice({
        kind: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'We could not verify your email. Please try again.',
      })
    }
  }

  const isTokenMissing = !token

  return (
    <div className="verify-shell" data-theme={theme}>
      <a className="verify-skip-link" href="#verify-content">
        Skip to content
      </a>

      <header className="verify-header">
        <Link className="verify-brand" to="/" aria-label="DinoAuth home">
          <DinoAuthMark className="verify-brand__mark" />
          <span>DinoAuth</span>
        </Link>
      </header>

      <main className="verify-frame" id="verify-content">
        <div className="verify-panel">
          <section className="verify-intro" aria-labelledby="verify-title">
            <span className="verify-intro__badge">
              <ShieldCheck size={15} aria-hidden="true" />
              Verify your email
            </span>
            <h1 id="verify-title">
              {status === 'success'
                ? 'Email verified.'
                : status === 'error'
                  ? 'Verification failed.'
                  : 'Verifying your email…'}
            </h1>
            <p>
              {status === 'success'
                ? 'Your account is now active. You can sign in to continue.'
                : status === 'error'
                  ? 'The verification link may be invalid or expired. Request a new one below.'
                  : 'Please wait while we verify your email address.'}
            </p>
          </section>

          <div className="verify-status">
            {status === 'success' && (
              <div className="verify-status__item verify-status--success">
                <CheckCircle2 size={48} aria-hidden="true" />
                <div>
                  <h2>Your email is verified</h2>
                  <p>
                    Your DinoAuth account is active. Sign in to access your
                    account and connected applications.
                  </p>
                </div>
              </div>
            )}
            {status === 'error' && (
              <div className="verify-status__item verify-status--error">
                <AlertCircle size={48} aria-hidden="true" />
                <div>
                  <h2>Verification could not be completed</h2>
                  <p>{notice?.message}</p>
                </div>
              </div>
            )}
            {status === 'pending' && (
              <div className="verify-status__item verify-status--pending">
                <p>Verifying your email address…</p>
              </div>
            )}
          </div>

          {status === 'success' && (
            <div className="verify-actions">
              <a className="verify-button" href="/sign-in">
                Sign in to your account
              </a>
            </div>
          )}

          {status === 'error' && (
            <div className="verify-actions">
              <a className="verify-button verify-button--outline" href="/sign-in">
                Try signing in
              </a>
              <a className="verify-button" href="/sign-up">
                Create a new account
              </a>
            </div>
          )}

          {isTokenMissing && (
            <div className="verify-actions">
              <a className="verify-button" href="/sign-in">
                Go to sign in
              </a>
              <a className="verify-button verify-button--outline" href="/sign-up">
                Create an account
              </a>
            </div>
          )}
        </div>
      </main>

      <p className="verify-legal">
        OAuth 2.0 and OpenID Connect, built for trust.
      </p>
    </div>
  )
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