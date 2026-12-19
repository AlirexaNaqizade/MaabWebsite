import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { InputCard } from '@/shared/components/InputCard'
import { register } from './registerApi'
import type { RegisterRequest } from './registerApi'

const registrationErrors: Partial<Record<number, string>> = {
  400: 'نام کاربری یا گذرواژه شرایط لازم را ندارد.',
  409: 'این نام کاربری قبلاً ثبت شده است.',
  429: 'تعداد تلاش‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.',
}

export function RegisterForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const data = new FormData(form)
    const request: RegisterRequest = {
      username: String(data.get('username') ?? '').trim(),
      password: String(data.get('password') ?? ''),
    }

    setSuccess(false)
    if (!request.username) {
      setError('نام کاربری را وارد کنید.')
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      const status = await register(request)
      if (status === 201) {
        form.reset()
        setSuccess(true)
      } else {
        setError(registrationErrors[status] ?? `ثبت‌نام انجام نشد (HTTP ${status}).`)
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
        label="گذرواژه (حداقل ۱۵ نویسه)"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={15}
        maxLength={128}
        disabled={isSubmitting}
        required
      />
      {error && <p role="alert">{error}</p>}
      <p role="status">{success && 'حساب کاربری با موفقیت ایجاد شد.'}</p>
      <button className="next-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'در حال ثبت‌نام…' : 'ثبت‌نام'}
      </button>
    </form>
  )
}
