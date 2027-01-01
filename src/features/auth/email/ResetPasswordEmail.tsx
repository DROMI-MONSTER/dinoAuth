import { renderToStaticMarkup } from 'react-dom/server'

export const RESET_PASSWORD_EMAIL_THEME = {
  paper: '#f2f5ff',
  surface: '#ffffff',
  surfaceMuted: '#e6ebff',
  ink: '#16213a',
  cobalt: '#3659ff',
  cobaltDeep: '#2647e7',
  citrus: '#d9f36a',
  muted: '#57647f',
  line: '#cbd5ef',
  softCitrus: '#f7fbe8',
  softCitrusLine: '#c7df62',
} as const

export type ResetPasswordEmailProps = {
  /** Absolute link to the frontend `/reset-password/:token` route. */
  resetUrl: string
  appName?: string
  expiresInMinutes?: number
}

const FONT_STACK =
  "'Space Grotesk', 'Space Grotesk Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"

const EMAIL_STYLES = `
  body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
  .rp-preheader { display: none; max-height: 0; max-width: 0; overflow: hidden; opacity: 0; mso-hide: all; }
  table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
  img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
  body { margin: 0 !important; padding: 0 !important; width: 100% !important; }
  a { color: ${RESET_PASSWORD_EMAIL_THEME.cobalt}; }
  @media only screen and (max-width: 620px) {
    .rp-shell { width: 100% !important; }
    .rp-gutter { padding-left: 18px !important; padding-right: 18px !important; }
    .rp-card-pad { padding-left: 22px !important; padding-right: 22px !important; }
    .rp-title { font-size: 30px !important; line-height: 34px !important; }
    .rp-brand-meta { display: none !important; }
    .rp-button a { display: block !important; }
  }
`

/**
 * Table-based, inline-styled password-reset email that mirrors the DinoAuth
 * light theme. Rendered to HTML for Resend (or any other ESP) by
 * `renderResetPasswordEmail`.
 */
export function ResetPasswordEmail({
  resetUrl,
  appName = 'DinoAuth',
  expiresInMinutes = 15,
}: ResetPasswordEmailProps) {
  const expiryLabel = `${expiresInMinutes} minute${expiresInMinutes === 1 ? '' : 's'}`
  const preheader = `Choose a new password for your ${appName} account. This single-use link expires in ${expiryLabel}.`

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="x-apple-disable-message-reformatting" />
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light only" />
        <title>{`Reset your ${appName} password`}</title>
        <style dangerouslySetInnerHTML={{ __html: EMAIL_STYLES }} />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          width: '100%',
          backgroundColor: RESET_PASSWORD_EMAIL_THEME.paper,
          color: RESET_PASSWORD_EMAIL_THEME.ink,
          fontFamily: FONT_STACK,
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        <div
          className="rp-preheader"
          style={{
            display: 'none',
            maxHeight: 0,
            maxWidth: 0,
            overflow: 'hidden',
            opacity: 0,
            fontSize: '1px',
            lineHeight: '1px',
            color: RESET_PASSWORD_EMAIL_THEME.paper,
          }}
        >
          {preheader}
        </div>

        <table
          role="presentation"
          width="100%"
          cellPadding={0}
          cellSpacing={0}
          border={0}
          style={{
            width: '100%',
            backgroundColor: RESET_PASSWORD_EMAIL_THEME.paper,
          }}
        >
          <tbody>
            <tr>
              <td align="center" style={{ padding: '0 12px' }}>
                <table
                  role="presentation"
                  className="rp-shell"
                  width={580}
                  cellPadding={0}
                  cellSpacing={0}
                  border={0}
                  style={{ width: '580px', maxWidth: '580px' }}
                >
                  <tbody>
                    {/* Brand bar */}
                    <tr>
                      <td style={{ padding: '28px 0 18px' }}>
                        <table
                          role="presentation"
                          width="100%"
                          cellPadding={0}
                          cellSpacing={0}
                          border={0}
                        >
                          <tbody>
                            <tr>
                              <td align="left" valign="middle">
                                <table
                                  role="presentation"
                                  cellPadding={0}
                                  cellSpacing={0}
                                  border={0}
                                  style={{ display: 'inline-table' }}
                                >
                                  <tbody>
                                    <tr>
                                      <td
                                        width={34}
                                        height={34}
                                        align="center"
                                        valign="middle"
                                        style={{
                                          width: '34px',
                                          height: '34px',
                                          borderRadius: '7px',
                                          backgroundColor:
                                            RESET_PASSWORD_EMAIL_THEME.cobalt,
                                          color: '#ffffff',
                                          fontFamily: FONT_STACK,
                                          fontSize: '17px',
                                          fontWeight: 700,
                                          lineHeight: '34px',
                                          textAlign: 'center',
                                        }}
                                      >
                                        D
                                      </td>
                                      <td
                                        valign="middle"
                                        style={{
                                          paddingLeft: '10px',
                                          color: RESET_PASSWORD_EMAIL_THEME.ink,
                                          fontFamily: FONT_STACK,
                                          fontSize: '19px',
                                          fontWeight: 700,
                                          letterSpacing: '-1px',
                                          lineHeight: '34px',
                                        }}
                                      >
                                        {appName}
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </td>
                              <td
                                className="rp-brand-meta"
                                align="right"
                                valign="middle"
                                style={{
                                  color: RESET_PASSWORD_EMAIL_THEME.muted,
                                  fontFamily: FONT_STACK,
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  letterSpacing: '1.4px',
                                  textTransform: 'uppercase',
                                }}
                              >
                                Account security
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>

                    {/* Card */}
                    <tr>
                      <td>
                        <table
                          role="presentation"
                          width="100%"
                          cellPadding={0}
                          cellSpacing={0}
                          border={0}
                          style={{
                            width: '100%',
                            backgroundColor: RESET_PASSWORD_EMAIL_THEME.surface,
                            border: `1px solid ${RESET_PASSWORD_EMAIL_THEME.line}`,
                            borderRadius: '12px',
                            borderCollapse: 'separate',
                            overflow: 'hidden',
                          }}
                        >
                          <tbody>
                            {/* Card header */}
                            <tr>
                              <td
                                className="rp-card-pad"
                                align="center"
                                style={{
                                  padding: '36px 44px 32px',
                                  backgroundColor:
                                    RESET_PASSWORD_EMAIL_THEME.surfaceMuted,
                                  borderBottom: `1px solid ${RESET_PASSWORD_EMAIL_THEME.line}`,
                                  textAlign: 'center',
                                }}
                              >
                                <table
                                  role="presentation"
                                  cellPadding={0}
                                  cellSpacing={0}
                                  border={0}
                                  align="center"
                                  style={{ margin: '0 auto 16px' }}
                                >
                                  <tbody>
                                    <tr>
                                      <td
                                        style={{
                                          border: `1px solid ${RESET_PASSWORD_EMAIL_THEME.line}`,
                                          borderRadius: '999px',
                                          backgroundColor:
                                            RESET_PASSWORD_EMAIL_THEME.surface,
                                          padding: '6px 13px',
                                          color: RESET_PASSWORD_EMAIL_THEME.cobalt,
                                          fontFamily: FONT_STACK,
                                          fontSize: '12px',
                                          fontWeight: 600,
                                          letterSpacing: '0.2px',
                                          lineHeight: '16px',
                                        }}
                                      >
                                        Password recovery
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                                <h1
                                  className="rp-title"
                                  style={{
                                    margin: 0,
                                    color: RESET_PASSWORD_EMAIL_THEME.ink,
                                    fontFamily: FONT_STACK,
                                    fontSize: '38px',
                                    fontWeight: 700,
                                    letterSpacing: '-1.5px',
                                    lineHeight: '42px',
                                    textAlign: 'center',
                                  }}
                                >
                                  Reset your password.
                                </h1>
                                <p
                                  style={{
                                    margin: '12px auto 0',
                                    maxWidth: '400px',
                                    color: RESET_PASSWORD_EMAIL_THEME.muted,
                                    fontFamily: FONT_STACK,
                                    fontSize: '16px',
                                    lineHeight: '25px',
                                    textAlign: 'center',
                                  }}
                                >
                                  We received a request to reset the password for
                                  your {appName} account.
                                </p>
                              </td>
                            </tr>

                            {/* Card body */}
                            <tr>
                              <td
                                className="rp-card-pad"
                                style={{
                                  padding: '32px 44px 36px',
                                  backgroundColor: RESET_PASSWORD_EMAIL_THEME.surface,
                                }}
                              >
                                <p
                                  style={{
                                    margin: 0,
                                    color: RESET_PASSWORD_EMAIL_THEME.ink,
                                    fontFamily: FONT_STACK,
                                    fontSize: '16px',
                                    lineHeight: '26px',
                                  }}
                                >
                                  Choose a new password for your account. This
                                  reset link works once and expires{' '}
                                  {expiryLabel} after it was sent.
                                </p>

                                {/* CTA */}
                                <table
                                  role="presentation"
                                  cellPadding={0}
                                  cellSpacing={0}
                                  border={0}
                                  style={{ margin: '26px 0 0' }}
                                >
                                  <tbody>
                                    <tr>
                                      <td
                                        className="rp-button"
                                        align="center"
                                        style={{
                                          borderRadius: '7px',
                                          backgroundColor:
                                            RESET_PASSWORD_EMAIL_THEME.cobalt,
                                        }}
                                      >
                                        <a
                                          href={resetUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          style={{
                                            display: 'inline-block',
                                            padding: '15px 28px',
                                            color: '#ffffff',
                                            fontFamily: FONT_STACK,
                                            fontSize: '16px',
                                            fontWeight: 700,
                                            lineHeight: '20px',
                                            textAlign: 'center',
                                            textDecoration: 'none',
                                          }}
                                        >
                                          Reset password
                                        </a>
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>

                                <p
                                  style={{
                                    margin: '22px 0 8px',
                                    color: RESET_PASSWORD_EMAIL_THEME.muted,
                                    fontFamily: FONT_STACK,
                                    fontSize: '13px',
                                    lineHeight: '20px',
                                  }}
                                >
                                  Button not working? Paste this link into your
                                  browser:
                                </p>
                                <table
                                  role="presentation"
                                  width="100%"
                                  cellPadding={0}
                                  cellSpacing={0}
                                  border={0}
                                  style={{
                                    width: '100%',
                                    backgroundColor:
                                      RESET_PASSWORD_EMAIL_THEME.paper,
                                    border: `1px solid ${RESET_PASSWORD_EMAIL_THEME.line}`,
                                    borderRadius: '6px',
                                  }}
                                >
                                  <tbody>
                                    <tr>
                                      <td
                                        style={{
                                          padding: '11px 13px',
                                          color: RESET_PASSWORD_EMAIL_THEME.cobalt,
                                          fontFamily:
                                            "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
                                          fontSize: '12px',
                                          lineHeight: '19px',
                                          wordBreak: 'break-all',
                                        }}
                                      >
                                        <a
                                          href={resetUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          style={{
                                            color: RESET_PASSWORD_EMAIL_THEME.cobalt,
                                            textDecoration: 'underline',
                                          }}
                                        >
                                          {resetUrl}
                                        </a>
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>

                                {/* Expiry callout */}
                                <table
                                  role="presentation"
                                  width="100%"
                                  cellPadding={0}
                                  cellSpacing={0}
                                  border={0}
                                  style={{
                                    width: '100%',
                                    marginTop: '22px',
                                    backgroundColor:
                                      RESET_PASSWORD_EMAIL_THEME.softCitrus,
                                    border: `1px solid ${RESET_PASSWORD_EMAIL_THEME.softCitrusLine}`,
                                    borderRadius: '7px',
                                  }}
                                >
                                  <tbody>
                                    <tr>
                                      <td
                                        style={{
                                          padding: '14px 16px',
                                          color: RESET_PASSWORD_EMAIL_THEME.ink,
                                          fontFamily: FONT_STACK,
                                          fontSize: '14px',
                                          lineHeight: '21px',
                                        }}
                                      >
                                        <strong style={{ fontWeight: 700 }}>
                                          Expires in {expiryLabel}.
                                        </strong>{' '}
                                        <span
                                          style={{
                                            color: RESET_PASSWORD_EMAIL_THEME.muted,
                                          }}
                                        >
                                          The link can only be used once. If it
                                          expires, request a fresh reset email
                                          from the sign-in page.
                                        </span>
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>

                                {/* Security note */}
                                <table
                                  role="presentation"
                                  width="100%"
                                  cellPadding={0}
                                  cellSpacing={0}
                                  border={0}
                                  style={{ width: '100%', marginTop: '26px' }}
                                >
                                  <tbody>
                                    <tr>
                                      <td
                                        style={{
                                          borderTop: `1px solid ${RESET_PASSWORD_EMAIL_THEME.line}`,
                                          paddingTop: '20px',
                                          color: RESET_PASSWORD_EMAIL_THEME.muted,
                                          fontFamily: FONT_STACK,
                                          fontSize: '13px',
                                          lineHeight: '20px',
                                        }}
                                      >
                                        <strong
                                          style={{
                                            color: RESET_PASSWORD_EMAIL_THEME.ink,
                                            fontWeight: 700,
                                          }}
                                        >
                                          Didn&apos;t request this?
                                        </strong>{' '}
                                        You can safely ignore this email. Your
                                        password will not change unless you open
                                        the link and set a new one.
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>

                    {/* Footer */}
                    <tr>
                      <td
                        align="center"
                        style={{
                          padding: '22px 16px 34px',
                          color: RESET_PASSWORD_EMAIL_THEME.muted,
                          fontFamily: FONT_STACK,
                          fontSize: '12px',
                          lineHeight: '19px',
                          textAlign: 'center',
                        }}
                      >
                        <p style={{ margin: 0 }}>
                          {appName} · OAuth 2.0 and OpenID Connect, built for
                          trust.
                        </p>
                        <p style={{ margin: '4px 0 0', opacity: 0.85 }}>
                          This is an automated message. Please do not reply.
                        </p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  )
}

export function renderResetPasswordEmailText({
  resetUrl,
  appName = 'DinoAuth',
  expiresInMinutes = 15,
}: ResetPasswordEmailProps) {
  const expiryLabel = `${expiresInMinutes} minute${expiresInMinutes === 1 ? '' : 's'}`
  return [
    `Reset your ${appName} password`,
    '',
    `We received a request to reset the password for your ${appName} account.`,
    '',
    `Choose a new password using this single-use link:`,
    resetUrl,
    '',
    `The link expires in ${expiryLabel}. If it expires, request a fresh reset email from the sign-in page.`,
    '',
    `Didn't request this? You can safely ignore this email. Your password will not change unless you open the link and set a new one.`,
    '',
    `${appName} · OAuth 2.0 and OpenID Connect, built for trust.`,
    'This is an automated message. Please do not reply.',
  ].join('\n')
}

export function renderResetPasswordEmail(props: ResetPasswordEmailProps) {
  const { appName = 'DinoAuth' } = props
  return {
    subject: `Reset your ${appName} password`,
    html: '<!doctype html>' + renderToStaticMarkup(<ResetPasswordEmail {...props} />),
    text: renderResetPasswordEmailText(props),
  }
}
