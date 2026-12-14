import { useRef, useState } from 'react'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { Icon } from '@/shared/components/Icon'
import { getUsageRatio, sampleMaterials } from '../materialCardDraft'
import type { MaterialCardDraft } from '../materialCardDraft'
import './materials-card.css'

const pageNumberFormat = new Intl.NumberFormat('fa-IR')
const percentFormat = new Intl.NumberFormat('fa-IR', { style: 'percent' })

interface MaterialFieldProps {
  field: keyof Omit<MaterialCardDraft, 'id'>
  label: string
  icon?: ComponentProps<typeof Icon>['name']
  variant?: 'accent' | 'outlined'
  children: ReactNode
}

function MaterialField({ field, label, icon, variant, children }: MaterialFieldProps) {
  return (
    <div className="materials-card-field" data-variant={variant}>
      <div className="materials-card-label">
        <label htmlFor={`material-${field}`}>{label}</label>
        {icon && <Icon name={icon} />}
      </div>
      <div className="materials-card-value">{children}</div>
    </div>
  )
}

export function MaterialsCard() {
  const [materials, setMaterials] = useState(sampleMaterials)
  const [pageIndex, setPageIndex] = useState(0)
  const nextId = useRef(sampleMaterials.length + 1)
  const material = materials[pageIndex]
  const pageNumber = pageNumberFormat.format(pageIndex + 1)
  const totalPages = pageNumberFormat.format(materials.length)
  const usageRatio = material ? getUsageRatio(material) : 0

  function addMaterial() {
    const id = nextId.current++
    setMaterials(current => [...current, {
      id, type: '', arrivalTime: '', unit: '', receivedQuantity: '', usedQuantity: '', location: '',
    }])
    setPageIndex(materials.length)
  }

  function deleteMaterial() {
    setMaterials(current => current.filter(item => item.id !== material.id))
    setPageIndex(Math.max(0, Math.min(pageIndex, materials.length - 2)))
  }

  function updateMaterial(field: MaterialFieldProps['field'], value: string) {
    setMaterials(current => current.map(item => item.id === material.id ? { ...item, [field]: value } : item))
  }

  return (
    <section className="materials-card" aria-labelledby="materials-card-heading">
      <header className="materials-card-header">
        <h2 id="materials-card-heading"><Icon name="package" /> مصالح</h2>
        {material && <bdi className="materials-card-tag" dir="ltr">Material-{pageIndex + 1}</bdi>}
        <button className="materials-card-add" type="button" onClick={addMaterial}>
          <Icon name="plus" /> افزودن مصالح
        </button>
      </header>

      {material ? (
        <>
          <div className="materials-card-pagination">
            <button className="materials-card-arrow" type="button" aria-label="مصالح قبلی"
              disabled={pageIndex === 0} onClick={() => setPageIndex(pageIndex - 1)}>
              <Icon name="chevronRight" />
            </button>
            <div className="materials-card-position">
              <span role="status" aria-label={`مصالح ${pageNumber} از ${totalPages}`}>
                {pageNumber} / {totalPages}
              </span>
              <button className="materials-card-delete" type="button" aria-label="حذف مصالح" onClick={deleteMaterial}>
                <Icon name="trash" />
              </button>
            </div>
            <button className="materials-card-arrow" type="button" aria-label="مصالح بعدی"
              disabled={pageIndex === materials.length - 1} onClick={() => setPageIndex(pageIndex + 1)}>
              <Icon name="chevronLeft" />
            </button>
          </div>

          <MaterialField field="type" label="نوع مصالح (Type)" icon="package" variant="accent">
            <textarea id="material-type" rows={2} value={material.type}
              onChange={event => updateMaterial('type', event.target.value)} />
          </MaterialField>

          <div className="materials-card-arrival">
            <MaterialField field="arrivalTime" label="ساعت ورود" icon="clock">
              <input id="material-arrivalTime" type="time" dir="ltr" value={material.arrivalTime}
                onChange={event => updateMaterial('arrivalTime', event.target.value)} />
            </MaterialField>
            <MaterialField field="unit" label="واحد" icon="scales">
              <input id="material-unit" type="text" value={material.unit}
                onChange={event => updateMaterial('unit', event.target.value)} />
            </MaterialField>
          </div>

          <div className="materials-card-usage">
            <div className="materials-card-quantities">
              <MaterialField field="receivedQuantity" label="مقدار ورودی" variant="outlined">
                <input id="material-receivedQuantity" type="text" inputMode="decimal" value={material.receivedQuantity}
                  onChange={event => updateMaterial('receivedQuantity', event.target.value)} />
                {material.unit && <span>{material.unit}</span>}
              </MaterialField>
              <MaterialField field="usedQuantity" label="مقدار مصرفی" variant="accent">
                <input id="material-usedQuantity" type="text" inputMode="decimal" value={material.usedQuantity}
                  onChange={event => updateMaterial('usedQuantity', event.target.value)} />
                {material.unit && <span>{material.unit}</span>}
              </MaterialField>
            </div>
            <div
              className="materials-card-ring"
              data-rounded={usageRatio > 0 && usageRatio < 1}
              style={{ '--usage-angle': `${Math.min(usageRatio, 1)}turn` } as CSSProperties}
            >
              <output htmlFor="material-receivedQuantity material-usedQuantity" className="materials-card-percent">
                <strong>{percentFormat.format(usageRatio)}</strong>
                <span>درصد مصرف</span>
              </output>
            </div>
          </div>

          <MaterialField field="location" label="محل مصرف" icon="location">
            <textarea id="material-location" rows={2} value={material.location}
              onChange={event => updateMaterial('location', event.target.value)} />
          </MaterialField>
        </>
      ) : <p className="materials-card-empty" role="status">هنوز مصالحی ثبت نشده است.</p>}
    </section>
  )
}
