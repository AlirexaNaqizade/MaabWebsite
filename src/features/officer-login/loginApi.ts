export interface LoginRequest {
  username: string
  password: string
}

interface AccessTokenResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
}

function isAccessToken(value: unknown): value is AccessTokenResponse {
  return !!value && typeof value === 'object'
    && 'accessToken' in value && typeof value.accessToken === 'string' && /^\S+$/.test(value.accessToken)
    && 'tokenType' in value && value.tokenType === 'Bearer'
    && 'expiresIn' in value && typeof value.expiresIn === 'number'
    && Number.isInteger(value.expiresIn) && value.expiresIn > 0 && value.expiresIn <= 2_147_483
}

export async function login(request: LoginRequest) {
  const response = await fetch('/api/DailyReportOfficerAuth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) return { status: response.status }

  const result: unknown = await response.json().catch(() => null)
  return { status: response.status, token: isAccessToken(result) ? result : undefined }
}
