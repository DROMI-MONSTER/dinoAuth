/**
 * Illustrative data for the landing-page protocol simulation.
 * All hosts use the reserved .example TLD and never touch the real API.
 */
export const DEMO_ISSUER = 'https://id.dinoauth.example'
export const DEMO_CLIENT_ID = 'acme-web'
export const DEMO_CLIENT_ORIGIN = 'https://app.acme.example'
export const DEMO_CALLBACK_URI = `${DEMO_CLIENT_ORIGIN}/auth/callback`
export const DEMO_SCOPES = ['openid', 'profile', 'email'] as const
export const DEMO_AUTH_CODE = 'ac_9f2d7c41e8'
export const DEMO_AUTH_CODE_SHORT = 'ac_9f2d…'
export const DEMO_STATE = 'st_x8Kq2m'
export const DEMO_NONCE = 'n_4Hd9pL'
export const DEMO_SUBJECT = 'usr_7f3a9c2e'

export const DEMO_ACCOUNT = {
  name: 'Maya Chen',
  email: 'maya@acme.example',
  password: 'dinoauth-demo',
  initials: 'MC',
  subject: DEMO_SUBJECT,
} as const

export type StageId = 'request' | 'authenticate' | 'consent' | 'code' | 'exchange' | 'verified'
export type FrameSide = 'client' | 'idp'
export type ActiveFrames = FrameSide | 'both'
export type ConnectorSignal =
  | 'none'
  | 'browser-request'
  | 'browser-response'
  | 'backchannel-roundtrip'

export interface WireRow {
  key: string
  value: string
}

export interface DemoStage {
  id: StageId
  index: string
  railLabel: string
  title: string
  summary: string
  /** Frames that receive full emphasis on desktop. */
  active: ActiveFrames
  /** The single frame shown on narrow screens. */
  primary: FrameSide
  clientUrl: string
  idpUrl: string
  idpTag: string
  signal: ConnectorSignal
  /** Seconds spent on this stage during automatic playback. */
  duration: number
  wire: {
    method: string
    path: string
    outcome: string
    tone: 'accent' | 'lime' | 'neutral'
    rows: WireRow[]
    note: string
  }
}

export const DEMO_STAGES: DemoStage[] = [
  {
    id: 'request',
    index: '01',
    railLabel: 'Request',
    title: 'Authorization request',
    summary: 'Acme redirects the browser to DinoAuth with a PKCE challenge and the requested scopes.',
    active: 'client',
    primary: 'client',
    clientUrl: 'app.acme.example/sign-in',
    idpUrl: 'id.dinoauth.example/oauth/authorize',
    idpTag: 'DinoAuth',
    signal: 'browser-request',
    duration: 4.8,
    wire: {
      method: 'GET',
      path: '/oauth/authorize',
      outcome: '302 redirect',
      tone: 'accent',
      rows: [
        { key: 'response_type', value: 'code' },
        { key: 'client_id', value: DEMO_CLIENT_ID },
        { key: 'redirect_uri', value: DEMO_CALLBACK_URI },
        { key: 'scope', value: DEMO_SCOPES.join(' ') },
        { key: 'state', value: `${DEMO_STATE} · returned unchanged` },
        { key: 'nonce', value: `${DEMO_NONCE} · echoed in ID token` },
        { key: 'PKCE', value: 'code_challenge=… · method=S256' },
      ],
      note: 'Acme sends the browser to DinoAuth. Only the SHA-256 challenge is shared; the code verifier stays on the client.',
    },
  },
  {
    id: 'authenticate',
    index: '02',
    railLabel: 'Sign in',
    title: 'User authentication',
    summary: 'The user signs in on DinoAuth and the pending authorization request resumes.',
    active: 'idp',
    primary: 'idp',
    clientUrl: 'app.acme.example/sign-in',
    idpUrl: 'id.dinoauth.example/sign-in',
    idpTag: 'DinoAuth',
    signal: 'none',
    duration: 4.8,
    wire: {
      method: 'POST',
      path: '/sign-in',
      outcome: '200 · cookie set',
      tone: 'accent',
      rows: [
        { key: 'email', value: DEMO_ACCOUNT.email },
        { key: 'account', value: 'verified account · password checked' },
        { key: 'Set-Cookie', value: 'idp_session=…; HttpOnly; SameSite=Lax · 24h' },
        { key: 'resume_session', value: 'HttpOnly · 5 min' },
        { key: 'next', value: '302 /oauth/authorize (request resumed)' },
      ],
      note: 'A verified account signs in and receives an HttpOnly IdP session. The browser then returns to /oauth/authorize to continue the pending request.',
    },
  },
  {
    id: 'consent',
    index: '03',
    railLabel: 'Consent',
    title: 'First-time consent',
    summary: 'The user reviews the requested scopes and approves access for Acme.',
    active: 'idp',
    primary: 'idp',
    clientUrl: 'app.acme.example/sign-in',
    idpUrl: 'id.dinoauth.example/consent',
    idpTag: 'DinoAuth',
    signal: 'none',
    duration: 5.2,
    wire: {
      method: 'POST',
      path: '/oauth/consent',
      outcome: '302 · code issued',
      tone: 'accent',
      rows: [
        { key: 'approved', value: 'true' },
        { key: 'approved_scopes', value: '["openid", "profile", "email"]' },
        { key: 'consent_transaction', value: 'single-use · 2 min' },
        { key: 'grant', value: 'stored per user + client' },
        { key: 'code_ttl', value: '5 min after consent · 1 min with existing grant' },
      ],
      note: 'Illustrative first-time consent. When every requested scope is already granted, DinoAuth skips this step and issues a code immediately.',
    },
  },
  {
    id: 'code',
    index: '04',
    railLabel: 'Code',
    title: 'Authorization code',
    summary: 'DinoAuth redirects back to Acme with a short-lived, single-use authorization code.',
    active: 'client',
    primary: 'client',
    clientUrl: `app.acme.example/auth/callback?code=${DEMO_AUTH_CODE_SHORT}&state=${DEMO_STATE}`,
    idpUrl: 'id.dinoauth.example/oauth/authorize',
    idpTag: 'DinoAuth',
    signal: 'browser-response',
    duration: 4.4,
    wire: {
      method: '302',
      path: DEMO_CALLBACK_URI,
      outcome: 'browser redirect',
      tone: 'lime',
      rows: [
        { key: 'Location', value: 'https://app.acme.example/auth/callback' },
        { key: 'code', value: `${DEMO_AUTH_CODE} · single-use · 5 min` },
        { key: 'state', value: DEMO_STATE },
        { key: 'bound_to', value: 'client acme-web + exact redirect URI' },
      ],
      note: 'DinoAuth redirects the browser to the exact registered callback with a short-lived, single-use code and the original state value.',
    },
  },
  {
    id: 'exchange',
    index: '05',
    railLabel: 'Exchange',
    title: 'Token exchange',
    summary: 'Acme exchanges the code and its PKCE verifier over a back-channel request for signed tokens.',
    active: 'both',
    primary: 'client',
    clientUrl: `app.acme.example/auth/callback?code=${DEMO_AUTH_CODE_SHORT}&state=${DEMO_STATE}`,
    idpUrl: 'id.dinoauth.example/oauth/token',
    idpTag: 'Token API',
    signal: 'backchannel-roundtrip',
    duration: 5.6,
    wire: {
      method: 'POST',
      path: '/oauth/token',
      outcome: '200 OK',
      tone: 'lime',
      rows: [
        { key: 'grant_type', value: 'authorization_code' },
        { key: 'code', value: DEMO_AUTH_CODE },
        { key: 'redirect_uri', value: DEMO_CALLBACK_URI },
        { key: 'code_verifier', value: 'private PKCE verifier · S256 checked' },
        { key: 'response', value: 'access_token, token_type=Bearer, expires_in=900, scope, id_token' },
        { key: 'cache', value: 'Cache-Control: no-store' },
      ],
      note: 'Back-channel exchange: Acme posts the code and its verifier directly to DinoAuth. The code is consumed once and both tokens are signed with RS256.',
    },
  },
  {
    id: 'verified',
    index: '06',
    railLabel: 'Signed in',
    title: 'Signed in',
    summary: 'Acme validates the tokens and shows the authenticated account with its verified identity.',
    active: 'client',
    primary: 'client',
    clientUrl: 'app.acme.example/account',
    idpUrl: 'id.dinoauth.example/oauth/authorize',
    idpTag: 'DinoAuth',
    signal: 'none',
    duration: 4.4,
    wire: {
      method: 'GET',
      path: '/.well-known/jwks.json',
      outcome: 'session established',
      tone: 'lime',
      rows: [
        { key: 'id_token', value: 'RS256 · 5 min · aud="acme-web"' },
        { key: 'access_token', value: 'RS256 · 15 min · Bearer' },
        { key: 'iss', value: `"${DEMO_ISSUER}"` },
        { key: 'sub', value: `"${DEMO_SUBJECT}"` },
        { key: 'scope', value: '"openid profile email"' },
        { key: 'checks', value: 'signature · issuer · audience · expiry · nonce' },
      ],
      note: "Acme verifies the ID token signature with DinoAuth's public JWKS and checks issuer, audience, expiry and nonce. Both tokens are short-lived RS256 JWTs.",
    },
  },
]

export const STAGE_COUNT = DEMO_STAGES.length
export const LAST_STAGE_INDEX = STAGE_COUNT - 1
