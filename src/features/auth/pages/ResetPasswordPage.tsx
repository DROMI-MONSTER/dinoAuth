import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../auth.api'
import { PasswordRecoveryShell } from '../components/PasswordRecoveryShell'
import { useTheme } from '../../../shared/theme/ThemeProvider'

type ResetStatus = 'idle' | 'submitting' | 'success'
type Notice = { kind: 'error'; message: string }
type FieldErrors = { password?: string; confirmPassword?: string }

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { id: 'upper', label: 'One uppercase letter', test: (value: string) => /[A-Z]/.test(value) },
  { id: 'lower', label: 'One lowercase letter', test: (value: string) => /[a-z]/.test(value) },
  { id: 'number', label: 'One number', test: (value: string) => /[0-9]/.test(value) },
  {
    id: 'symbol',
    label: 'One of @ $ ! % * ? &',
    test: (value: string) => /[@$!%*?&]/.test(value),
  },
] as const

export function ResetPasswordPage() {
  const { token } = useParams<{ token?: string }>()
  const [searchParams] = useSearchParams()
  const tokenValue = (token ?? searchParams.get('token') ?? '').trim()

  const { theme } = useTheme()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [status, setStatus] = useState<ResetStatus>('idle')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState<Notice | null>(null)

  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLInputElement>(null)
  const successRef = useRef<HTMLHeadingElement>(null)

  const isSubmitting = status === 'submitting'
  const isSuccess = status === 'success'
  const hasToken = tokenValue.length > 0

  useEffect(() => {
    if (isSuccess) successRef.current?.focus()
  }, [isSuccess])

  function handlePasswordChange(value: string) {
    setPassword(value)
    setFieldErrors((previous) => {
      if (!previous.password && !previous.confirmPassword) return previous
      return {
        password: previous.password ? getPasswordError(value) : previous.password,
        confirmPassword: previous.confirmPassword
          ? getConfirmPasswordError(confirmPassword, value)
          : previous.confirmPassword,
      }
    })
  }

  function handleConfirmChange(value: string) {
    setConfirmPassword(value)
    setFieldErrors((previous) => {
      if (!previous.confirmPassword) return previous
      return {
        ...previous,
        confirmPassword: getConfirmPasswordError(value, password),
      }
    })
  }

  function handlePasswordBlur() {
    if (password.length === 0) return
    setFieldErrors((previous) => ({
      ...previous,
      password: getPasswordError(password),
    }))
  }

  function handleConfirmBlur() {
    if (confirmPassword.length === 0) return
    setFieldErrors((previous) => ({
      ...previous,
      confirmPassword: getConfirmPasswordError(confirmPassword, password),
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setNotice(null)

    const passwordError = getPasswordError(password)
    const confirmError = getConfirmPasswordError(confirmPassword, password)
    if (passwordError || confirmError) {
      setFieldErrors({ password: passwordError, confirmPassword: confirmError })
      if (passwordError) passwordRef.current?.focus()
      else confirmRef.current?.focus()
      return
    }

    if (!hasToken) return

    setStatus('submitting')
    setFieldErrors({})

    try {
      const result = await resetPassword(tokenValue, password)
      if (!result.ok) {
        setStatus('idle')
        setNotice({
          kind: 'error',
          message:
            result.message ||
            `We could not reset your password (request failed with status ${result.status}).`,
        })
        return
      }

      setStatus('success')
      setPassword('')
      setConfirmPassword('')
      setShowPassword(false)
      setShowConfirm(false)
    } catch {
      setStatus('idle')
      setNotice({
        kind: 'error',
        message:
          'We could not reach the reset service. Check your connection and try again.',
      })
    }
  }

  const title = isSuccess
    ? 'Password updated.'
    : !hasToken
      ? 'Reset link incomplete.'
      : 'Set a new password.'

  const description = isSuccess
    ? 'Your new password is saved. Sign in to continue to DinoAuth.'
    : !hasToken
      ? 'This reset link is missing its token. Request a new reset email to continue.'
      : 'Choose a new password for your DinoAuth account. This reset link works once and expires 15 minutes after it was sent.'

  const footer = isSuccess ? undefined : !hasToken ? undefined : (
    <>
      <p>
        Link expired or invalid?{' '}
        <Link to="/forgot-password">Request a new reset link</Link>
      </p>
      <span className="recovery-footer__links">
        <Link to="/sign-in">Sign in</Link>
        <Link className="recovery-footer__home" to="/">
          Back to DinoAuth
        </Link>
      </span>
    </>
  )

  return (
    <PasswordRecoveryShell
      theme={theme}
      badgeIcon={<KeyRound size={15} aria-hidden="true" />}
      badgeLabel="Password recovery"
      title={title}
      description={description}
      footer={footer}
    >
      {isSuccess && (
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
              <h2 ref={successRef} tabIndex={-1}>
                Your password has been updated
              </h2>
              <p>
                The reset link is now used up. Sign in with your new password
                to continue.
              </p>
            </div>
          </div>
          <div className="recovery-actions">
            <Link className="recovery-button recovery-button--primary" to="/sign-in">
              Sign in with your new password
            </Link>
            <Link className="recovery-button recovery-button--outline" to="/">
              Back to DinoAuth
            </Link>
          </div>
        </div>
      )}

      {!isSuccess && !hasToken && (
        <div className="recovery-body">
          <div className="recovery-result recovery-result--error" role="alert">
            <span className="recovery-result__icon" aria-hidden="true">
              <AlertCircle size={26} />
            </span>
            <div>
              <h2>Open the newest link from your email</h2>
              <p>
                Reset links are single-use and expire after 15 minutes. Request
                a fresh email if your link is missing, invalid or expired.
              </p>
            </div>
          </div>
          <div className="recovery-actions">
            <Link className="recovery-button recovery-button--primary" to="/forgot-password">
              Request a new reset link
            </Link>
            <Link className="recovery-button recovery-button--outline" to="/sign-in">
              Back to sign in
            </Link>
          </div>
        </div>
      )}

      {!isSuccess && hasToken && (
        <form
          className="recovery-form"
          id="reset-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting}
        >
          <div className="recovery-fields">
            <div className="recovery-field">
              <label htmlFor="reset-password">New password</label>
              <span className="recovery-password-input">
                <input
                  ref={passwordRef}
                  autoComplete="new-password"
                  autoCapitalize="none"
                  aria-describedby={
                    fieldErrors.password
                      ? 'reset-password-requirements reset-password-error'
                      : 'reset-password-requirements'
                  }
                  aria-invalid={Boolean(fieldErrors.password)}
                  id="reset-password"
                  minLength={8}
                  name="password"
                  pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&]).{8,}"
                  required
                  spellCheck={false}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onBlur={handlePasswordBlur}
                  onChange={(event) => handlePasswordChange(event.target.value)}
                />
                <button
                  className="recovery-password-toggle"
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

              {fieldErrors.password && (
                <p
                  className="recovery-field__error"
                  id="reset-password-error"
                  role="alert"
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  {fieldErrors.password}
                </p>
              )}

              <div className="recovery-rules" id="reset-password-requirements">
                <p className="recovery-rules__title">Password requirements</p>
                <ul className="recovery-rules__list" aria-label="Password requirements">
                  {PASSWORD_RULES.map((rule) => {
                    const met = rule.test(password)
                    return (
                      <li
                        className="recovery-rule"
                        data-met={met}
                        key={rule.id}
                        aria-label={`${rule.label}: ${met ? 'met' : 'not met'}`}
                      >
                        <span className="recovery-rule__mark" aria-hidden="true">
                          {met && <Check size={12} strokeWidth={3} />}
                        </span>
                        {rule.label}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>

            <div className="recovery-field">
              <label htmlFor="reset-confirm-password">Confirm new password</label>
              <span className="recovery-password-input">
                <input
                  ref={confirmRef}
                  autoComplete="new-password"
                  autoCapitalize="none"
                  aria-describedby={
                    fieldErrors.confirmPassword ? 'reset-confirm-password-error' : undefined
                  }
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  id="reset-confirm-password"
                  minLength={8}
                  name="confirmPassword"
                  required
                  spellCheck={false}
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onBlur={handleConfirmBlur}
                  onChange={(event) => handleConfirmChange(event.target.value)}
                />
                <button
                  className="recovery-password-toggle"
                  type="button"
                  aria-label={showConfirm ? 'Hide password confirmation' : 'Show password confirmation'}
                  aria-pressed={showConfirm}
                  onClick={() => setShowConfirm((visible) => !visible)}
                >
                  {showConfirm ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </span>

              {fieldErrors.confirmPassword && (
                <p
                  className="recovery-field__error"
                  id="reset-confirm-password-error"
                  role="alert"
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <aside className="recovery-submit-panel">
            <span className="recovery-submit-panel__mark" aria-hidden="true">
              <KeyRound size={23} strokeWidth={1.8} />
            </span>
            <div>
              <h2>Back to your account.</h2>
              <p>
                After the reset, sign in with your new password. Your password
                stays in this tab and is never saved in browser storage.
              </p>
            </div>
            <button
              className="recovery-submit-button"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Updating password…' : 'Update password'}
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

function getPasswordError(value: string) {
  if (value.length === 0) return 'Enter a new password.'
  if (!PASSWORD_RULES.every((rule) => rule.test(value))) {
    return 'Use at least 8 characters with upper- and lowercase letters, a number, and one of @ $ ! % * ? &.'
  }
  return undefined
}

function getConfirmPasswordError(value: string, password: string) {
  if (value.length === 0) return 'Confirm your new password.'
  if (value !== password) return 'Your passwords do not match.'
  return undefined
}
