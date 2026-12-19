import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { startOfficerSession } from '@/shared/api/officerSession'
import { InputCard } from '@/shared/components/InputCard'
import { login } from './loginApi'
import type { LoginRequest } from './loginApi'

const loginErrors: Partial<Record<number, string>> = {
  400: 'نام کاربری و گذرواژه را بررسی کنید.',
  401: 'نام کاربری یا گذرواژه نادرست است.',
  429: 'تعداد تلاش‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.',
}

export function LoginForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const data = new FormData(event.currentTarget)
    const request: LoginRequest = {
      username: String(data.get('username') ?? '').trim(),
      password: String(data.get('password') ?? ''),
    }
    if (!request.username) {
      setError('نام کاربری را وارد کنید.')
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      const { status, token } = await login(request)
      if (token) {
        startOfficerSession(token.accessToken, token.expiresIn)
      } else {
        setError(loginErrors[status] ?? 'ورود انجام نشد. دوباره تلاش کنید.')
      }
    } catch {
      setError('ارتباط با سرور برقرار نشد. دوباره تلاش کنید.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="project-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <InputCard
        label="نام کاربری"
        name="username"
        autoComplete="username"
        dir="auto"
        maxLength={254}
        disabled={isSubmitting}
        required
      />
      <InputCard
        label="گذرواژه"
        name="password"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        disabled={isSubmitting}
        required
      />
      {error && <p role="alert">{error}</p>}
      <button className="next-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'در حال ورود…' : 'ورود'}
      </button>
    </form>
  )
}
