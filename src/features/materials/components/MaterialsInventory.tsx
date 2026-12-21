import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { readInventory, readPhoto, recordMovement } from '../materialInventory'
import type { MovementMode } from '../materialInventory'
import './materials-inventory.css'

const movementCopy = {
  add: { title: 'افزودن به موجودی مصالح', submit: 'ثبت افزودن', success: 'موجودی مصالح افزایش یافت.' },
  consume: { title: 'ثبت مصرف مصالح', submit: 'ثبت مصرف', success: 'مصرف مصالح ثبت شد.' },
  outgoing: { title: 'ثبت خروج مصالح', submit: 'ثبت خروج', success: 'خروج مصالح ثبت شد.' },
}

const numberFormat = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 3 })

export function MaterialsInventory() {
  const [inventory, setInventory] = useState(readInventory)
  const [mode, setMode] = useState<MovementMode | null>(null)
  const [selected, setSelected] = useState(0)
  const [preview, setPreview] = useState<string>()
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selectRef = useRef<HTMLSelectElement>(null)
  const amountRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  const photoRef = useRef<HTMLInputElement>(null)
  const savingRef = useRef(false)
  const adding = mode === 'add'
  const item = inventory.materials[selected]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!mode || !dialog || dialog.open) return
    dialog.showModal()
    const firstField = mode === 'add' ? selectRef.current : amountRef.current
    firstField?.focus()
  }, [mode])

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview)
  }, [preview])

  function openMovement(nextMode: MovementMode, index = 0) {
    setSelected(index)
    setError('')
    setStatus('')
    setMode(nextMode)
  }

  async function submitMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const amount = amountRef.current
    const description = descriptionRef.current
    const photo = photoRef.current?.files?.[0]
    if (savingRef.current || !mode || !amount || !photo) return

    const note = description?.value.trim()
    if (description && !note) {
      description.setCustomValidity('توضیحات را وارد کنید.')
      description.reportValidity()
      return
    }

    const quantity = Math.round(amount.valueAsNumber * 1000)
    const delta = adding ? quantity : -quantity
    savingRef.current = true
    setSaving(true)
    setError('')
    try {
      const image = await readPhoto(photo)
      const result = recordMovement({ material: selected, delta, mode, reason: note, image })
      setInventory(result.inventory)
      if (!result.saved) {
        setError('مقدار واردشده را بررسی کنید.')
        return
      }
      dialogRef.current?.close()
      setStatus(movementCopy[mode].success)
    } catch {
      setError('ثبت انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کنید یا تصویر کوچک‌تری انتخاب کنید.')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <>
      <section className="materials-inventory" aria-labelledby="inventory-title">
        <header className="inventory-heading">
          <div>
            <h2 id="inventory-title">موجودی مصالح</h2>
            <p>{numberFormat.format(inventory.materials.length)} نوع مصالح</p>
          </div>
          <button type="button" className="inventory-primary" onClick={() => openMovement('add')}>
            ＋ افزودن مصالح
          </button>
        </header>
        <div className="inventory-columns"><span>نام مصالح</span><span>موجودی فعلی</span></div>
        <div>
          {inventory.materials.map(({ name, unit, stock }, index) => (
            <article key={name} className="inventory-row" aria-labelledby={`inventory-material-${index}`}>
              <h3 id={`inventory-material-${index}`}>{name}</h3>
              <div className="inventory-quantity"><strong>{numberFormat.format(stock / 1000)}</strong><span>{unit}</span></div>
              <div className="inventory-actions">
                <button type="button" className="inventory-secondary" onClick={() => openMovement('add', index)}>＋ افزودن</button>
                <button type="button" className="inventory-secondary" onClick={() => openMovement('consume', index)}>− مصرف</button>
                <button type="button" className="inventory-secondary" onClick={() => openMovement('outgoing', index)}>خروج</button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <p className="inventory-status" role="status">{status}</p>
      <dialog
        ref={dialogRef}
        className="inventory-dialog"
        aria-labelledby="inventory-form-title"
        onCancel={event => { if (savingRef.current) event.preventDefault() }}
        onClose={() => { setMode(null); setPreview(undefined) }}
      >
        {mode && item && (
          <>
            <header className="inventory-dialog-heading">
              <h2 id="inventory-form-title">{movementCopy[mode].title}</h2>
              <button type="button" className="inventory-close" aria-label="بستن" disabled={saving}
                onClick={() => dialogRef.current?.close()}>×</button>
            </header>
            <form onSubmit={submitMovement}>
              <fieldset disabled={saving}>
                {adding && (
                  <label>مصالح
                    <select ref={selectRef} value={selected} onChange={event => setSelected(Number(event.target.value))}>
                      {inventory.materials.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
                    </select>
                  </label>
                )}
                <p className="inventory-hint">
                  {!adding && `${item.name} · `}موجودی فعلی: {numberFormat.format(item.stock / 1000)} {item.unit}
                </p>
                <label>توضیحات
                  <textarea ref={descriptionRef} rows={2} maxLength={500} required
                    onChange={event => event.currentTarget.setCustomValidity('')} />
                </label>
                <label>مقدار ({item.unit})
                  <input ref={amountRef} type="number" min="0.001" step="0.001" max={adding ? undefined : item.stock / 1000}
                    inputMode="decimal" required />
                </label>
                <label className="inventory-photo">تصویر
                  <input ref={photoRef} type="file" accept="image/*" required onChange={event => {
                    const file = event.currentTarget.files?.[0]
                    const isImage = file?.type.startsWith('image/')
                    event.currentTarget.setCustomValidity(file && !isImage ? 'یک فایل تصویری انتخاب کنید.' : '')
                    setPreview(file && isImage ? URL.createObjectURL(file) : undefined)
                  }} />
                  {preview && <img src={preview} alt="پیش‌نمایش تصویر" />}
                </label>
                {error && <p className="inventory-error" role="alert">{error}</p>}
                <div className="inventory-form-actions">
                  <button className="inventory-primary" type="submit">
                    {saving ? 'در حال ثبت…' : movementCopy[mode].submit}
                  </button>
                  <button className="inventory-secondary" type="button" onClick={() => dialogRef.current?.close()}>انصراف</button>
                </div>
              </fieldset>
            </form>
          </>
        )}
      </dialog>
    </>
  )
}
