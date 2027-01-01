# DinoAuth transactional emails

Themed email templates that match the DinoAuth light theme (paper `#f2f5ff`, cobalt `#3659ff`, citrus `#d9f36a`, Space Grotesk with system fallbacks).

## Reset password

- Source component and renderer: `src/features/auth/email/ResetPasswordEmail.tsx`
  - `renderResetPasswordEmail({ resetUrl, appName?, expiresInMinutes? })` returns `{ subject, html, text }`.
  - Uses table-based layout and inline styles for email-client compatibility.
- Static hand-off template: `emails/reset-password.html`
  - Replace the `{{RESET_URL}}` placeholder with the absolute frontend reset link, for example
    `https://<frontend-origin>/reset-password/<token>`.
  - The default expiry copy is 15 minutes, matching `POST /forget-password` in `documentation.md`.

The email never contains the user's password, and the link should be the only personalized value.
Keep the frontend reset page success copy neutral and do not expose account existence in the forgot-password flow.
