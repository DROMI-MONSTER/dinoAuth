import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, LoaderCircle, MailCheck } from 'lucide-react'
import { verifyEmail } from '../auth.api'
import { PasswordRecoveryShell } from '../components/PasswordRecoveryShell'
import { useTheme } from '../../../shared/theme/ThemeProvider'

type VerifyStatus = 'pending' | 'success' | 'error' | 'missing'

type Notice = { message: string }

export function VerifyEmailPage() {
  const { theme } = useTheme()
  const { token } = useParams<{ token?: string }>()
  const tokenValue = (token ?? '').trim()
  const hasToken = tokenValue.length > 0

  const [status, setStatus] = useState<VerifyStatus>(hasToken ? 'pending' : 'missing')
  const [notice, setNotice] = useState<Notice | null>(null)

  const attemptedTokenRef = useRef<string | null>(null)
  const attemptIdRef = useRef(0)
  const resultRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!hasToken) {
      attemptedTokenRef.current = null
      attemptIdRef.current += 1
      setStatus('missing')
      setNotice(null)
      return
    }

    // The backend consumes the token on the first POST. Guard against React
    // StrictMode re-running effects so a valid link is never replayed.
    if (attemptedTokenRef.current === tokenValue) return
    attemptedTokenRef.current = tokenValue

    const attemptId = ++attemptIdRef.current
    setStatus('pending')
    setNotice(null)

    verifyEmail(tokenValue)
      .then((result) => {
        if (attemptId !== attemptIdRef.current) return

        if (result.ok) {
          setStatus('success')
          return
        }

        setStatus('error')
        setNotice({
          message:
            result.message ||
            `We could not verify this link (request failed with status ${result.status}).`,
        })
      })
      .catch(() => {
        if (attemptId !== attemptIdRef.current) return
        setStatus('error')
        setNotice({
          message:
            'We could not reach the verification service. Check your connection and try again.',
        })
      })
  }, [hasToken, tokenValue])

  useEffect(() => {
    if (status === 'success' || status === 'error') resultRef.current?.focus()
  }, [status])

  const title =
    status === 'success'
      ? 'Email verified.'
      : status === 'error'
        ? 'Verification failed.'
        : status === 'missing'
          ? 'Verification link incomplete.'
          : 'Verifying your email…'

  const description =
    status === 'success'
      ? 'Your account is now active. You can sign in to continue.'
      : status === 'error'
        ? 'The verification link may be invalid, expired, or already used.'
        : status === 'missing'
          ? 'This verification link is missing its token. Open the newest verification email from DinoAuth to continue.'
          : 'Please wait while we verify your email address.'

  const footer =
    status === 'pending' ? (
      <p>
        Verification links are single-use and expire 20 minutes after they are
        sent.
      </p>
    ) : status === 'error' || status === 'missing' ? (
      <>
        <p>
          Verification links are single-use and expire 20 minutes after they
          are sent. If your address is already verified, sign in instead.
        </p>
        <span className="recovery-footer__links">
          <Link to="/sign-in">Sign in</Link>
          <Link to="/sign-up">Create an account</Link>
        </span>
      </>
    ) : undefined

  return (
    <PasswordRecoveryShell
      theme={theme}
      badgeIcon={<MailCheck size={15} aria-hidden="true" />}
      badgeLabel="Email verification"
      title={title}
      description={description}
      footer={footer}
    >
      {status === 'pending' && (
        <div className="recovery-body">
          <div
            className="recovery-result recovery-result--pending"
            role="status"
            aria-live="polite"
            aria-busy="true"
          >
            <span className="recovery-result__icon" aria-hidden="true">
              <LoaderCircle className="recovery-spinner" size={26} />
            </span>
            <div>
              <h2>Checking your verification link</h2>
              <p>Hold on while we confirm this email address with DinoAuth.</p>
            </div>
          </div>
        </div>
      )}

      {status === 'success' && (
        <div className="recovery-body">
          <div
            className="recovery-result recovery-result--success"
            role="status"
            aria-live="polite"
          >
            <span className="recovery-result__icon" aria-hidden="true">
              <CheckCircle2 size={26} />
            </span>
            <div>
              <h2 ref={resultRef} tabIndex={-1}>
                Your email is verified
              </h2>
              <p>
                Your DinoAuth account is active. Sign in to access your account
                and connected applications.
              </p>
            </div>
          </div>
          <div className="recovery-actions">
            <Link className="recovery-button recovery-button--primary" to="/sign-in">
              Sign in to your account
            </Link>
            <Link className="recovery-button recovery-button--outline" to="/">
              Back to DinoAuth
            </Link>
          </div>
        </div>
      )}

      {(status === 'error' || status === 'missing') && (
        <div className="recovery-body">
          <div className="recovery-result recovery-result--error" role="alert">
            <span className="recovery-result__icon" aria-hidden="true">
              <AlertCircle size={26} />
            </span>
            <div>
              <h2 ref={resultRef} tabIndex={-1}>
                {status === 'missing'
                  ? 'Open the newest link from your email'
                  : 'Verification could not be completed'}
              </h2>
              <p>
                {status === 'missing'
                  ? 'No verification token was provided. Open the full link from your DinoAuth email, or sign in if your address is already verified.'
                  : notice?.message ||
                    'The verification link is invalid, expired, or has already been used.'}
              </p>
            </div>
          </div>
          <div className="recovery-actions">
            <Link className="recovery-button recovery-button--primary" to="/sign-in">
              Go to sign in
            </Link>
            <Link className="recovery-button recovery-button--outline" to="/">
              Back to DinoAuth
            </Link>
          </div>
        </div>
      )}
    </PasswordRecoveryShell>
  )
}
