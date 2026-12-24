import { useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { InputCard } from '@/shared/components/InputCard'
import { createMaterial, createProjectMaterial } from '../materialsApi'
import type { CreateMaterialRequest, MaterialUnit } from '../materialsApi'

const materialTypes = [
  { value: 0, label: 'بتن آماده' },
  { value: 1, label: 'میلگرد' },
  { value: 2, label: 'سیمان' },
] as const satisfies ReadonlyArray<{ value: CreateMaterialRequest['type']; label: string }>

const maxUnitMultiplier = 3.4028234663852886e38

export function CreateMaterialForm({ scope = 'catalog' }: { scope?: 'catalog' | 'project' }) {
  const submitting = useRef(false)
  const nextUnitId = useRef(0)
  const [unitIds, setUnitIds] = useState<number[]>([])
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const isSaving = status === 'saving'
  const isProjectMaterial = scope === 'project'

  function addUnit() {
    const id = nextUnitId.current++
    setUnitIds(ids => [...ids, id])
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const form = event.currentTarget
    const data = new FormData(form)
    const persianName = String(data.get('persianName') ?? '').trim()
    const type = materialTypes.find(option => String(option.value) === data.get('type'))
    if (!persianName || !type) return
    const amount = Number(data.get('amount') || NaN)
    if (isProjectMaterial && !Number.isFinite(amount)) return

    const units: MaterialUnit[] = []
    for (const id of unitIds) {
      const unitName = String(data.get(`unitName-${id}`) ?? '').trim()
      const multiplierValue = data.get(`unitMultiplier-${id}`)
      if (!unitName || typeof multiplierValue !== 'string' || !multiplierValue) return

      const multiplier = Number(multiplierValue)
      if (!Number.isFinite(multiplier) || Math.abs(multiplier) > maxUnitMultiplier) return
      units.push({ persianName: unitName, multiplier })
    }

    submitting.current = true
    setStatus('saving')
    try {
      const material: CreateMaterialRequest = { persianName, type: type.value, units }
      if (isProjectMaterial) {
        await createProjectMaterial({ ...material, amount })
      } else {
        await createMaterial(material)
      }
      form.reset()
      setUnitIds([])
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
        {isProjectMaterial && (
          <InputCard label="موجودی اولیه" name="amount" type="number" inputMode="decimal" step="any" required />
        )}
        <fieldset className="material-units">
          <legend>واحدهای مصالح</legend>
          {unitIds.map((id, index) => (
            <fieldset key={id} className="material-unit">
              <legend>واحد {index + 1}</legend>
              <InputCard label="نام فارسی واحد" name={`unitName-${id}`} dir="auto" pattern={'.*\\S.*'} required />
              <InputCard
                label="ضریب تبدیل"
                name={`unitMultiplier-${id}`}
                type="number"
                step="any"
                min={-maxUnitMultiplier}
                max={maxUnitMultiplier}
                required
              />
              <button
                type="button"
                aria-label={`حذف واحد ${index + 1}`}
                onClick={() => setUnitIds(ids => ids.filter(unitId => unitId !== id))}
              >
                حذف واحد
              </button>
            </fieldset>
          ))}
          <button type="button" onClick={addUnit}>افزودن واحد</button>
        </fieldset>
      </fieldset>
      {status === 'error' && <p role="alert">ثبت مصالح انجام نشد. دوباره تلاش کنید.</p>}
      <div role="status">{status === 'saved' && 'مصالح با موفقیت ثبت شد.'}</div>
      <button className="next-button" type="submit" disabled={isSaving}>
        {isSaving ? 'در حال ثبت…' : 'ثبت مصالح'}
      </button>
    </form>
  )
}
