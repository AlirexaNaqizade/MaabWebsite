export interface RegisterRequest {
  username: string
  password: string
}

export async function register(request: RegisterRequest): Promise<number> {
  const response = await fetch('/api/DailyReportOfficerAuth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  return response.status
}
