import { clearOfficerSession, getOfficerSession } from './officerSession'

export async function reportFetch(path: `/api/${string}`, options?: RequestInit) {
  const session = getOfficerSession()
  if (!session) throw new Error('Officer sign-in required')

  if (session.expiresAt <= Date.now()) {
    clearOfficerSession(session)
    throw new Error('Officer session expired')
  }

  const headers = new Headers(options?.headers)
  headers.set('Authorization', `Bearer ${session.accessToken}`)
  const response = await fetch(path, { ...options, headers, mode: 'same-origin' })
  if (response.status === 401) clearOfficerSession(session)
  return response
}
