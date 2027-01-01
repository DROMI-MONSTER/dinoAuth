import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  CircleHelp,
  KeyRound,
  LogOut,
  ShieldCheck,
  Smartphone,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'
import { ThemeToggle } from '../../../shared/components/ui/theme-toggle'
import { useTheme } from '../../../shared/theme/ThemeProvider'
import {
  DashboardApiError,
  getDashboardProfile,
  logoutDashboardSession,
} from '../dashboard.api'
import type { DashboardProfile } from '../dashboard.types'
import './LeadsDashboard.css'

type ProfileState =
  | { status: 'loading' }
  | { status: 'ready'; profile: DashboardProfile }
  | { status: 'error'; message: string }

export function LeadsDashboard() {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const [profileState, setProfileState] = useState<ProfileState>({ status: 'loading' })
  const [reloadCount, setReloadCount] = useState(0)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setProfileState({ status: 'loading' })

    getDashboardProfile(controller.signal)
      .then((profile) => setProfileState({ status: 'ready', profile }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof DashboardApiError && error.status === 401) {
          navigate('/sign-in', { replace: true })
          return
        }
        setProfileState({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Your account could not be loaded. Please try again.',
        })
      })

    return () => controller.abort()
  }, [navigate, reloadCount])

  async function handleLogout() {
    setLoggingOut(true)
    setLogoutError(null)

    try {
      await logoutDashboardSession()
      navigate('/sign-in', { replace: true })
    } catch (error) {
      if (error instanceof DashboardApiError && error.status === 401) {
        navigate('/sign-in', { replace: true })
        return
      }
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'Your session could not be ended. Please try again.',
      )
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="dashboard-shell" data-theme={theme}>
      <a className="dashboard-skip" href="#dashboard-main">
        Skip to content
      </a>

      <header className="dashboard-header">
        <div className="dashboard-header__inner">
          <Link className="dashboard-brand" to="/" aria-label="DinoAuth home">
            <DinoAuthMark className="dashboard-brand__mark" />
            <span>DinoAuth</span>
          </Link>

          {profileState.status === 'ready' && (
            <nav className="dashboard-nav" aria-label="Account navigation">
              <a href="#overview" aria-current="page">Overview</a>
              <a href="#applications">Applications</a>
              <a href="#sessions">Sessions</a>
              <a href="#activity">Activity</a>
              <a href="#account">Account</a>
            </nav>
          )}

          <div className="dashboard-header__actions">
            <ThemeToggle />
            {profileState.status === 'ready' && (
              <button
                className="dashboard-logout"
                onClick={() => {
                  setLogoutError(null)
                  setLogoutDialogOpen(true)
                }}
                type="button"
              >
                <LogOut size={16} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="dashboard-main" id="dashboard-main">
        {profileState.status === 'loading' && <DashboardLoading />}
        {profileState.status === 'error' && (
          <section className="dashboard-load-state" aria-labelledby="dashboard-error-title">
            <span className="dashboard-state-icon dashboard-state-icon--error" aria-hidden="true">
              <CircleHelp size={22} />
            </span>
            <h1 id="dashboard-error-title">Account details are unavailable</h1>
            <p role="alert">{profileState.message}</p>
            <button
              className="dashboard-button dashboard-button--primary"
              onClick={() => setReloadCount((count) => count + 1)}
              type="button"
            >
              Try again
            </button>
          </section>
        )}
        {profileState.status === 'ready' && (
          <DashboardOverview profile={profileState.profile} />
        )}
      </main>

      <footer className="dashboard-footer">
        <span>DinoAuth account</span>
        <a
          href="https://dinoapi.anshdaerrox.me/.well-known/openid-configuration"
          target="_blank"
          rel="noreferrer"
        >
          OIDC configuration <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </footer>

      <LogoutDialog
        error={logoutError}
        isOpen={logoutDialogOpen}
        isSubmitting={loggingOut}
        onCancel={() => {
          if (!loggingOut) {
            setLogoutDialogOpen(false)
            setLogoutError(null)
          }
        }}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  )
}

function DashboardOverview({ profile }: { profile: DashboardProfile }) {
  return (
    <div className="dashboard-content" id="overview">
      <div className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">Account overview</p>
          <h1>Identity and security</h1>
          <p className="dashboard-heading__copy">
            Signed in as <strong>{profile.email}</strong>
          </p>
        </div>
        <div className="dashboard-session-pill">
          <span aria-hidden="true" />
          Current session active
        </div>
      </div>

      <section className="dashboard-bento" aria-label="Account and security overview">
        <article className="dashboard-card dashboard-card--identity">
          <div className="dashboard-card__topline">
            <span className="dashboard-icon dashboard-icon--accent" aria-hidden="true">
              <UserRound size={19} />
            </span>
            <span className="dashboard-label">Your account</span>
          </div>
          <div className="dashboard-identity">
            <div className="dashboard-avatar" aria-hidden="true">
              {getInitials(profile.username)}
            </div>
            <div className="dashboard-identity__copy">
              <h2>{profile.username}</h2>
              <p>{profile.email}</p>
            </div>
          </div>
          <div className="dashboard-card__rule" />
          <dl className="dashboard-account-meta">
            <div>
              <dt>Member since</dt>
              <dd>
                <time dateTime={profile.createdAt}>{formatDate(profile.createdAt)}</time>
              </dd>
            </div>
            <div>
              <dt>Account ID</dt>
              <dd className="dashboard-account-id">{profile.publicId}</dd>
            </div>
          </dl>
        </article>

        <article className="dashboard-card dashboard-card--verified">
          <div className="dashboard-card__topline">
            <span className="dashboard-icon dashboard-icon--success" aria-hidden="true">
              <BadgeCheck size={19} />
            </span>
            <span className="dashboard-label">Email status</span>
          </div>
          <div className="dashboard-status-heading">
            <h2>Verified</h2>
            <span className="dashboard-status-dot" aria-hidden="true" />
          </div>
          <p>Your authenticated account is verified.</p>
          <div className="dashboard-card__footnote">
            <ShieldCheck size={15} aria-hidden="true" />
            Confirmed by your active account session
          </div>
        </article>

        <article className="dashboard-card dashboard-card--current-session">
          <div className="dashboard-card__topline">
            <span className="dashboard-icon" aria-hidden="true">
              <Smartphone size={19} />
            </span>
            <span className="dashboard-label">Current session</span>
          </div>
          <h2>This browser</h2>
          <p>The session used to open this page is active.</p>
          <span className="dashboard-inline-status">
            <span aria-hidden="true" />
            Active now
          </span>
        </article>

        <article className="dashboard-card dashboard-card--password">
          <div className="dashboard-card__topline">
            <span className="dashboard-icon" aria-hidden="true">
              <KeyRound size={19} />
            </span>
            <span className="dashboard-label">Password</span>
          </div>
          <h2>Reset your password</h2>
          <p>Use the existing email reset flow to choose a new password.</p>
          <Link className="dashboard-card-link" to="/forgot-password">
            Start password reset <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </article>

        <UnavailableCard
          id="applications"
          icon={<UsersRound size={19} />}
          label="Connected applications"
          title="Application access"
          description="Connected application details and permission controls are not available in the account API yet."
          className="dashboard-card--applications"
        />

        <UnavailableCard
          id="sessions"
          icon={<Smartphone size={19} />}
          label="Other sessions"
          title="Session management"
          description="Only this active session is confirmed. Other device details and session revocation are not available yet."
          className="dashboard-card--sessions"
        />

        <UnavailableCard
          id="activity"
          icon={<Activity size={19} />}
          label="Account activity"
          title="Activity history"
          description="Sign-in events and permission changes are not exposed by the current account API."
          className="dashboard-card--activity"
        />

        <article className="dashboard-card dashboard-card--account" id="account">
          <div className="dashboard-card__topline">
            <span className="dashboard-icon" aria-hidden="true">
              <UserRound size={19} />
            </span>
            <span className="dashboard-label">Account settings</span>
          </div>
          <h2>Profile information</h2>
          <dl className="dashboard-profile-fields">
            <div>
              <dt>Username</dt>
              <dd>{profile.username}</dd>
            </div>
            <div>
              <dt>Email address</dt>
              <dd>{profile.email}</dd>
            </div>
          </dl>
          <p className="dashboard-unavailable-note">
            Profile editing and account deletion are not available in the account API yet.
          </p>
        </article>
      </section>
    </div>
  )
}

function UnavailableCard({
  className,
  description,
  icon,
  id,
  label,
  title,
}: {
  className: string
  description: string
  icon: ReactNode
  id: string
  label: string
  title: string
}) {
  return (
    <article className={`dashboard-card dashboard-card--unavailable ${className}`} id={id}>
      <div className="dashboard-card__topline">
        <span className="dashboard-icon" aria-hidden="true">{icon}</span>
        <span className="dashboard-label">{label}</span>
        <span className="dashboard-unavailable-tag">Unavailable</span>
      </div>
      <div className="dashboard-unavailable-body">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </article>
  )
}

function DashboardLoading() {
  return (
    <section
      className="dashboard-loading"
      aria-label="Loading account dashboard"
      aria-busy="true"
      id="overview"
    >
      <div className="dashboard-loading__heading">
        <span className="dashboard-skeleton dashboard-skeleton--eyebrow" />
        <span className="dashboard-skeleton dashboard-skeleton--title" />
        <span className="dashboard-skeleton dashboard-skeleton--copy" />
      </div>
      <div className="dashboard-loading__grid">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="dashboard-skeleton-card" key={index}>
            <span className="dashboard-skeleton dashboard-skeleton--label" />
            <span className="dashboard-skeleton dashboard-skeleton--line" />
            <span className="dashboard-skeleton dashboard-skeleton--line dashboard-skeleton--short" />
          </div>
        ))}
      </div>
    </section>
  )
}

function LogoutDialog({
  error,
  isOpen,
  isSubmitting,
  onCancel,
  onClose,
  onConfirm,
}: {
  error: string | null
  isOpen: boolean
  isSubmitting: boolean
  onCancel: () => void
  onClose: () => void
  onConfirm: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  if (!isOpen) return null

  return (
    <dialog
      className="dashboard-dialog"
      aria-labelledby="dashboard-logout-title"
      onCancel={(event) => {
        if (isSubmitting) event.preventDefault()
      }}
      onClose={onClose}
      ref={dialogRef}
    >
      <span className="dashboard-icon dashboard-icon--accent" aria-hidden="true">
        <LogOut size={19} />
      </span>
      <h2 id="dashboard-logout-title">Sign out of DinoAuth?</h2>
      <p>This ends the current browser session. You can sign in again at any time.</p>
      {error && <p className="dashboard-dialog__error" role="alert">{error}</p>}
      <div className="dashboard-dialog__actions">
        <button
          className="dashboard-button dashboard-button--secondary"
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          Keep me signed in
        </button>
        <button
          className="dashboard-button dashboard-button--primary"
          disabled={isSubmitting}
          onClick={onConfirm}
          type="button"
        >
          {isSubmitting ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </dialog>
  )
}

function getInitials(username: string) {
  const initials = username
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
  return initials.toLocaleUpperCase() || 'DA'
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}