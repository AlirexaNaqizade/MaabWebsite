interface OfficerSession {
  accessToken: string
  expiresAt: number
}

let session: OfficerSession | null = null
let expiryTimer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

export function getOfficerSession() {
  return session
}

export function subscribeToOfficerSession(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function clearOfficerSession(currentSession: OfficerSession) {
  if (session !== currentSession) return

  clearTimeout(expiryTimer)
  session = null
  listeners.forEach((listener) => listener())
}

export function startOfficerSession(accessToken: string, expiresIn: number) {
  clearTimeout(expiryTimer)
  const lifetime = expiresIn * 1000
  const nextSession = { accessToken, expiresAt: Date.now() + lifetime }
  session = nextSession
  expiryTimer = setTimeout(() => clearOfficerSession(nextSession), lifetime)
  listeners.forEach((listener) => listener())
}
