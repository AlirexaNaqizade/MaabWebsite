import { useEffect } from 'react'
import { LoginForm } from '@/features/officer-login'

const title = 'ورود مسئول گزارش روزانه'

export function LoginPage() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title
    return () => { document.title = previousTitle }
  }, [])

  return (
    <main className="project-page">
      <h1>{title}</h1>
      <LoginForm />
    </main>
  )
}
