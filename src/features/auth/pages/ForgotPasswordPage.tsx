import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, KeyRound, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { requestPasswordReset } from '../auth.api'
import { PasswordRecoveryShell } from '../components/PasswordRecoveryShell'
import { useTheme } from '../../../shared/theme/ThemeProvider'

type RequestStatus = 'idle' | 'submitting' | 'sent'
type Notice = { message: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ForgotPasswordPage() {
  const { theme } = useTheme()
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)
  const [status, setStatus] = useState<RequestStatus>('idle')
  const [notice, setNotice] = useState<Notice | null>(null)

  const emailRef = useRef<HTMLInputElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)

  const isSubmitting = status === 'submitting'
  const isSent = status === 'sent'

  useEffect(() => {
    if (isSent) resultRef.current?.focus()
  }, [isSent])

  function validateEmail(value: string) {
    const clean = value.trim()
    if (clean.length === 0) return 'Enter your email address.'
    if (!EMAIL_PATTERN.test(clean)) return 'Enter a valid email address.'
    return undefined
  }

  function handleEmailChange(value: string) {
    setEmail(value)
    if (emailError) setEmailError(validateEmail(value) ?? null)
  }

  function handleEmailBlur() {
    if (email.length === 0) return
    setEmailError(validateEmail(email) ?? null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setNotice(null)

    const emailErrorValue = validateEmail(email)
    if (emailErrorValue) {
      setEmailError(emailErrorValue)
      emailRef.current?.focus()
      return
    }

    setStatus('submitting')
    setEmailError(null)

    try {
      const result = await requestPasswordReset(email.trim())
      if (result.ok || result.status === 404) {
        // Keep the confirmation neutral so it never reveals whether an account exists.
        setStatus('sent')
        return
      }

      setStatus('idle')
      if (result.status === 400) {
        const message = result.message || 'Enter a valid email address.'
        setEmailError(message)
        emailRef.current?.focus()
        return
      }

      setNotice({
        message:
          result.message ||
          `We could not request a reset link (request failed with status ${result.status}).`,
      })
    } catch {
      setStatus('idle')
      setNotice({
        message:
          'We could not reach the reset service. Check your connection and try again.',
      })
    }
  }

  function handleUseDifferentEmail() {
    setStatus('idle')
    setEmail('')
    setEmailError(null)
    setNotice(null)
    requestAnimationFrame(() => emailRef.current?.focus())
  }

  const title = isSent ? 'Check your inbox.' : 'Forgot your password?'
  const description = isSent
    ? 'If an account exists for that email, reset instructions have been sent. The single-use link expires 15 minutes after it is sent.'
    : 'Enter the email linked to your DinoAuth account. We will send a single-use link to reset your password.'

  return (
    <PasswordRecoveryShell
      theme={theme}
      badgeIcon={<KeyRound size={15} aria-hidden="true" />}
      badgeLabel="Password recovery"
      title={title}
      description={description}
      footer={
        isSent ? undefined : (
          <>
            <p>
              Remembered your password? <Link to="/sign-in">Log in</Link>
            </p>
            <Link className="recovery-footer__home" to="/">
              Back to DinoAuth
            </Link>
          </>
        )
      }
    >
      {isSent && (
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
                What happens next
              </h2>
              <p>
                If an account exists for {email.trim()}, a single-use reset link
                is on its way. It expires 15 minutes after it is sent. If it
                does not arrive, check your spam folder or request another.
              </p>
            </div>
          </div>
          <div className="recovery-actions">
            <Link className="recovery-button recovery-button--outline" to="/sign-in">
              Back to sign in
            </Link>
            <button
              className="recovery-button recovery-button--outline"
              type="button"
              onClick={handleUseDifferentEmail}
            >
              Use a different email
            </button>
          </div>
        </div>
      )}

      {!isSent && (
        <form
          className="recovery-form"
          id="forgot-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting}
        >
          <div className="recovery-fields">
            <div className="recovery-field">
              <label htmlFor="forgot-email">Email address</label>
              <span className="recovery-email-input">
                <Mail size={17} aria-hidden="true" />
                <input
                  ref={emailRef}
                  autoComplete="email"
                  aria-describedby={emailError ? 'forgot-email-error' : undefined}
                  aria-invalid={Boolean(emailError)}
                  id="forgot-email"
                  inputMode="email"
                  maxLength={322}
                  name="email"
                  placeholder="you@example.com"
                  required
                  spellCheck={false}
                  type="email"
                  value={email}
                  onBlur={handleEmailBlur}
                  onChange={(event) => handleEmailChange(event.target.value)}
                />
              </span>
              {emailError && (
                <p className="recovery-field__error" id="forgot-email-error" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  {emailError}
                </p>
              )}
            </div>

            <p className="recovery-hint">
              For privacy, we show the same confirmation whether or not an
              account exists for the address.
            </p>
          </div>

          <aside className="recovery-submit-panel">
            <span className="recovery-submit-panel__mark" aria-hidden="true">
              <Mail size={23} strokeWidth={1.8} />
            </span>
            <div>
              <h2>We will take it from here.</h2>
              <p>
                Reset links are single-use and expire 15 minutes after they are
                sent. Check your spam folder if it does not arrive.
              </p>
            </div>
            <button
              className="recovery-submit-button"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Sending reset link…' : 'Send reset link'}
            </button>
          </aside>

          {notice && (
            <p className="recovery-notice recovery-notice--error" role="alert" aria-live="assertive">
              <AlertCircle size={17} aria-hidden="true" />
              <span>{notice.message}</span>
            </p>
          )}
        </form>
      )}
    </PasswordRecoveryShell>
  )
}
