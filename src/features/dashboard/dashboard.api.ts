import { isDashboardProfile, type DashboardProfile } from './dashboard.types'

const API_BASE_URL = 'https://dinoapi.anshdaerrox.me'

export class DashboardApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message)
    this.name = 'DashboardApiError'
  }
}

export async function getDashboardProfile(signal?: AbortSignal): Promise<DashboardProfile> {
  const response = await request('/me', { method: 'GET', signal })
  const payload = await readPayload(response)

  if (!response.ok) {
    throw new DashboardApiError(
      getMessage(payload) || `Your account could not be loaded (request ${response.status}).`,
      response.status,
    )
  }

  const profile = getData(payload)
  if (!isDashboardProfile(profile)) {
    throw new DashboardApiError('The account service returned incomplete profile information.')
  }

  return profile
}

export async function logoutDashboardSession(): Promise<void> {
  const response = await request('/logout', { method: 'POST' })

  if (!response.ok) {
    const payload = await readPayload(response)
    throw new DashboardApiError(
      getMessage(payload) || `Your session could not be ended (request ${response.status}).`,
      response.status,
    )
  }
}

async function request(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: 'include',
    })
  } catch (error) {
    if (init.signal?.aborted) throw error
    throw new DashboardApiError('The account service could not be reached. Check your connection and try again.')
  }
}

async function readPayload(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return undefined
  }
}

function getMessage(payload: unknown): string | undefined {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    typeof payload.message === 'string'
  ) {
    return payload.message
  }
}

function getData(payload: unknown): unknown {
  if (typeof payload === 'object' && payload !== null && 'data' in payload) {
    return payload.data
  }
  return payload
}
