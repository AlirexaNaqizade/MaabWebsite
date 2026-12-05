import { useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { InputCard } from '@/shared/components/InputCard'
import { createTaskItem } from '../taskItemApi'

export function CreateTaskItemForm() {
  const submitting = useRef(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [created, setCreated] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const form = event.currentTarget
    const data = new FormData(form)
    const code = String(data.get('code') ?? '').trim()
    const title = String(data.get('title') ?? '').trim()
    const description = String(data.get('description') ?? '').trim()
    const endDate = String(data.get('endDate') ?? '')

    setCreated(false)
    if (!code || !title) {
      setSubmitError('کد و عنوان فعالیت را وارد کنید.')
      return
    }

    submitting.current = true
    setIsSubmitting(true)
    setSubmitError('')
    try {
      await createTaskItem({ code, title, description, startDate, endDate })
      form.reset()
      setStartDate('')
      setCreated(true)
    } catch {
      setSubmitError('ذخیره فعالیت انجام نشد. دوباره تلاش کنید.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form className="project-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <fieldset className="task-creation-fields" disabled={isSubmitting}>
        <InputCard label="کد فعالیت" name="code" dir="auto" required />
        <InputCard label="عنوان فعالیت" name="title" dir="auto" required />
        <div className="task-creation-dates">
          <InputCard
            label="تاریخ شروع"
            name="startDate"
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            value={startDate}
            onChange={(event) => setStartDate(event.currentTarget.value)}
          />
          <InputCard label="تاریخ پایان" name="endDate" type="date" min={startDate || '0001-01-01'} max="9999-12-31" />
        </div>
        <label className="input-card">
          <span>
            توضیحات
            <textarea name="description" rows={3} dir="auto" />
          </span>
        </label>
      </fieldset>
      {submitError && <p role="alert">{submitError}</p>}
      <div role="status">{created && 'فعالیت با موفقیت ایجاد شد.'}</div>
      <button className="next-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'در حال ذخیره…' : 'ذخیره فعالیت'}
      </button>
    </form>
  )
}
