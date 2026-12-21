import { useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { InputCard } from '@/shared/components/InputCard'
import { createMaterial } from '../materialsApi'
import type { CreateMaterialRequest } from '../materialsApi'

const materialTypes = [
  { value: 0, label: 'بتن آماده' },
  { value: 1, label: 'میلگرد' },
  { value: 2, label: 'سیمان' },
] as const satisfies ReadonlyArray<{ value: CreateMaterialRequest['type']; label: string }>

export function CreateMaterialForm() {
  const submitting = useRef(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const isSaving = status === 'saving'

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const form = event.currentTarget
    const data = new FormData(form)
    const persianName = String(data.get('persianName') ?? '').trim()
    const type = materialTypes.find(option => String(option.value) === data.get('type'))
    if (!persianName || !type) return

    submitting.current = true
    setStatus('saving')
    try {
      await createMaterial({ persianName, type: type.value })
      form.reset()
      setStatus('saved')
    } catch {
      setStatus('error')
    } finally {
      submitting.current = false
    }
  }

  return (
    <form className="project-form" onSubmit={handleSubmit} aria-busy={isSaving}>
      <fieldset className="material-creation-fields" disabled={isSaving}>
        <InputCard label="نام فارسی مصالح" name="persianName" dir="auto" pattern={'.*\\S.*'} required />
        <label className="input-card">
          <span>
            نوع مصالح <span className="required" aria-hidden="true">*</span>
            <select name="type" defaultValue="" required>
              <option value="" disabled>نوع مصالح را انتخاب کنید</option>
              {materialTypes.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </span>
        </label>
      </fieldset>
      {status === 'error' && <p role="alert">ثبت مصالح انجام نشد. دوباره تلاش کنید.</p>}
      <div role="status">{status === 'saved' && 'مصالح با موفقیت ثبت شد.'}</div>
      <button className="next-button" type="submit" disabled={isSaving}>
        {isSaving ? 'در حال ثبت…' : 'ثبت مصالح'}
      </button>
    </form>
  )
}
