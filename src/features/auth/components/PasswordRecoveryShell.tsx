import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { DinoAuthMark } from '../../../shared/components/DinoAuthMark'
import { ThemeToggle } from '../../../shared/components/ui/theme-toggle'
import '../pages/PasswordRecovery.css'

export type RecoveryTheme = 'light' | 'dark'

interface PasswordRecoveryShellProps {
  theme: RecoveryTheme
  badgeIcon: ReactNode
  badgeLabel: string
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export function PasswordRecoveryShell({
  theme,
  badgeIcon,
  badgeLabel,
  title,
  description,
  children,
  footer,
}: PasswordRecoveryShellProps) {
  return (
    <div className="recovery-shell" data-theme={theme}>
      <a className="recovery-skip-link" href="#recovery-content">
        Skip to content
      </a>

      <header className="recovery-header">
        <Link className="recovery-brand" to="/" aria-label="DinoAuth home">
          <DinoAuthMark className="recovery-brand__mark" />
          <span>DinoAuth</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="recovery-frame" id="recovery-content">
        <div className="recovery-panel">
          <section className="recovery-intro" aria-labelledby="recovery-title">
            <span className="recovery-intro__badge">
              {badgeIcon}
              {badgeLabel}
            </span>
            <h1 id="recovery-title">{title}</h1>
            <p>{description}</p>
          </section>

          {children}

          {footer && <footer className="recovery-footer">{footer}</footer>}
        </div>
      </main>

      <p className="recovery-legal">
        OAuth 2.0 and OpenID Connect, built for trust.
      </p>
    </div>
  )
}
