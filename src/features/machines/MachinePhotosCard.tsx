import { useRef } from 'react'
import { Icon } from '@/shared/components/Icon'
import type { MachineDraft } from './machineDraft'
import type { MachinesDraft } from './useMachinesDraft'
import './machine-card.css'

const slots = ['Pic-1', 'Pic-2']
const photoCountFormat = new Intl.NumberFormat('fa-IR')

interface MachinePhotosCardProps {
  machine: MachineDraft | undefined
  upload: MachinesDraft['uploadMachinePhoto']
  isUploading: boolean
  isSaving: boolean
  uploadFailed: boolean
}

export function MachinePhotosCard({ machine, upload, isUploading, isSaving, uploadFailed }: MachinePhotosCardProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const selectedSlot = useRef(0)
  const photoCount = photoCountFormat.format(machine?.images.slice(0, slots.length).filter(Boolean).length ?? 0)
  const slotCount = photoCountFormat.format(slots.length)

  return (
    <section className="machine-card machine-photos-card" aria-labelledby="machine-photos-heading">
      <header className="machine-photos-header">
        <h2 id="machine-photos-heading">تصاویر ماشین‌آلات کارگاه</h2>
        <span aria-label={`${photoCount} تصویر از ${slotCount} تصویر`}>{photoCount} / {slotCount}</span>
      </header>

      <p className="machine-photos-hint">جایگاه تصویر دستگاه را انتخاب کنید.</p>
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={event => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file && machine) void upload(machine.id, selectedSlot.current, file)
        }}
      />

      <div className="machine-photos-slots">
        {slots.map((slot, index) => {
          const image = machine?.images[index]
          return (
            <button
              className="machine-photo-slot"
              type="button"
              key={slot}
              disabled={!machine || isUploading || isSaving}
              onClick={() => {
                selectedSlot.current = index
                fileInput.current?.click()
              }}
            >
              {image
                ? <img className="machine-photo-preview" src={image.url} alt="" />
                : <span className="machine-photo-icon"><Icon name="camera" /></span>}
              <bdi dir="ltr">{slot}</bdi>
              <span className="machine-photo-hint">{image ? 'تعویض تصویر' : 'عکاسی / انتخاب'}</span>
            </button>
          )
        })}
      </div>
      {isUploading && <p role="status">در حال بارگذاری تصویر…</p>}
      {uploadFailed && <p role="alert">بارگذاری تصویر انجام نشد. دوباره تلاش کنید.</p>}
    </section>
  )
}
