const API_BASE_URL = 'https://dinoapi.anshdaerrox.me'

export type AuthApiResult = {
  ok: boolean
  status: number
  message?: string
}

async function postAuthJson(
  path: string,
  body: Record<string, unknown>,
): Promise<AuthApiResult> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  })

  let message: string | undefined
  try {
    message = getResponseMessage(await response.json())
  } catch {
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: 'The server returned an unreadable response. Please try again.',
      }
    }
  }

  return { ok: response.ok, status: response.status, message }
}

export function resetPassword(token: string, password: string) {
  return postAuthJson(`/reset-password/${encodeURIComponent(token)}`, { password })
}

export function requestPasswordReset(email: string) {
  return postAuthJson('/forget-password', { email })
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
