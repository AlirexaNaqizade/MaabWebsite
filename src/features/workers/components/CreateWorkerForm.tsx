import { useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { InputCard } from '@/shared/components/InputCard'
import type { DayWorker } from '@/shared/project-day'
import { addDayWorker, createWorkerAndAddToProject } from '../workerApi'
import type { WorkerInput } from '../workerApi'

interface CreateWorkerFormProps {
  dayId: string
  onSaved: (dayWorker: DayWorker) => void
}

export function CreateWorkerForm({ dayId, onSaved }: CreateWorkerFormProps) {
  const submitting = useRef(false)
  const pendingAssignment = useRef<{ dayId: string; code: string; id: string } | undefined>(undefined)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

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

    if (!worker.name || !worker.familyName || !worker.code) {
      setSubmitError('نام، نام خانوادگی و کد ملی را وارد کنید.')
      return
    }

    submitting.current = true
    setIsSubmitting(true)
    setSubmitError('')
    let projectWorkerSaved = false
    try {
      const savedWorker = await createWorkerAndAddToProject(worker)
      projectWorkerSaved = true

      let assignment = pendingAssignment.current
      if (assignment?.dayId !== dayId || assignment.code !== savedWorker.code) {
        // AddWorker upserts by ID, so retrying a lost response writes the same row.
        const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) =>
          byte.toString(16).padStart(2, '0')).join('')
        assignment = { dayId, code: savedWorker.code, id }
        pendingAssignment.current = assignment
      }

      const dayWorker = await addDayWorker(dayId, assignment.id, savedWorker)
      pendingAssignment.current = undefined
      onSaved(dayWorker)
    } catch {
      setSubmitError(projectWorkerSaved
        ? 'افزودن کارکن به گزارش روزانه انجام نشد. دوباره تلاش کنید.'
        : 'افزودن کارکن به پروژه انجام نشد. دوباره تلاش کنید.')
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
      <button className="next-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'در حال ذخیره…' : 'افزودن به پروژه'}
      </button>
    </form>
  )
}
