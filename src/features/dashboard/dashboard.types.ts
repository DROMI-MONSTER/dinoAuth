export type DashboardProfile = {
  publicId: string
  username: string
  email: string
  dob: string | null
  createdAt: string
  updatedAt: string
}

export function isDashboardProfile(value: unknown): value is DashboardProfile {
  if (typeof value !== 'object' || value === null) return false

  const profile = value as Record<string, unknown>
  return (
    typeof profile.publicId === 'string' &&
    typeof profile.username === 'string' &&
    typeof profile.email === 'string' &&
    (typeof profile.dob === 'string' || profile.dob === null) &&
    typeof profile.createdAt === 'string' &&
    typeof profile.updatedAt === 'string'
  )
}
