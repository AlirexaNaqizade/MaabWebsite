import { Link } from 'react-router-dom'
import { RegisterForm } from '@/features/registration'

export function RegisterPage() {
  return (
    <main className="project-page">
      <h1>ثبت‌نام آزمایشی</h1>
      <RegisterForm />
      <p><Link to="/login">ورود به حساب کاربری</Link></p>
    </main>
  )
}
