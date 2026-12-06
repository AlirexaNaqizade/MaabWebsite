import { useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { InputCard } from '@/shared/components/InputCard'
import { createWorkerAndAddToProject } from '../workerApi'
import type { WorkerInput } from '../workerApi'

export function CreateWorkerForm() {
  const submitting = useRef(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [saved, setSaved] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const form = event.currentTarget
    const data = new FormData(form)
    const read = (field: keyof WorkerInput) => String(data.get(field) ?? '').trim()
    const worker: WorkerInput = {
      name: read('name'),
      familyName: read('familyName'),
      code: read('code'),
      phoneNumber: read('phoneNumber'),
      email: read('email'),
      type: read('type'),
    }

    setSaved(false)
    if (!worker.name || !worker.familyName || !worker.code) {
      setSubmitError('نام، نام خانوادگی و کد ملی را وارد کنید.')
      return
    }

    submitting.current = true
    setIsSubmitting(true)
    setSubmitError('')
    try {
      await createWorkerAndAddToProject(worker)
      form.reset()
      setSaved(true)
    } catch {
      setSubmitError('افزودن کارکن به پروژه انجام نشد. دوباره تلاش کنید.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form className="project-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <fieldset className="worker-creation-fields" disabled={isSubmitting}>
        <InputCard label="نام" name="name" autoComplete="given-name" dir="auto" required />
        <InputCard label="نام خانوادگی" name="familyName" autoComplete="family-name" dir="auto" required />
        <InputCard label="کد ملی" name="code" dir="auto" required />
        <InputCard label="شماره تماس" name="phoneNumber" type="tel" autoComplete="tel" dir="ltr" />
        <InputCard label="ایمیل" name="email" type="email" autoComplete="email" dir="ltr" />
        <InputCard label="نوع کارکن" name="type" dir="auto" />
      </fieldset>
      {submitError && <p role="alert">{submitError}</p>}
      <div role="status">{saved && 'کارکن به پروژه اضافه شد.'}</div>
      <button className="next-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'در حال ذخیره…' : 'افزودن به پروژه'}
      </button>
    </form>
  )
}
