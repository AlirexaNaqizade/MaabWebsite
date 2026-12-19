import { useRef } from 'react'
import { useReportImageUrl } from '@/shared/api/useReportImageUrl'
import { Icon } from '@/shared/components/Icon'
import type { ReportAssetItem } from './reportAssetDraft'
import './machine-card.css'

const slots = ['Pic-1', 'Pic-2']
const photoCountFormat = new Intl.NumberFormat('fa-IR')

function PhotoPreview({ src }: { src: string }) {
  const url = useReportImageUrl(src)
  return <img className="machine-photo-preview" src={url} alt="" />
}

interface ReportAssetPhotosCardProps {
  title: string
  hint?: string
  item: Pick<ReportAssetItem, 'id' | 'images'> | undefined
  onPhotoSelect: (id: string, slotIndex: number, file: File) => void | Promise<void>
  isUploading?: boolean
  isBusy?: boolean
  uploadFailed?: boolean
}

export function ReportAssetPhotosCard({
  title, hint = 'جایگاه تصویر دستگاه را انتخاب کنید.', item, onPhotoSelect, isUploading, isBusy, uploadFailed,
}: ReportAssetPhotosCardProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const selectedSlot = useRef(0)
  const photoCount = photoCountFormat.format(item?.images.slice(0, slots.length).filter(Boolean).length ?? 0)
  const slotCount = photoCountFormat.format(slots.length)

  return (
    <section className="machine-card machine-photos-card" aria-labelledby="machine-photos-heading">
      <header className="machine-photos-header">
        <h2 id="machine-photos-heading">{title}</h2>
        <span aria-label={`${photoCount} تصویر از ${slotCount} تصویر`}>{photoCount} / {slotCount}</span>
      </header>

      <p className="machine-photos-hint">{hint}</p>
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={event => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file && item) void onPhotoSelect(item.id, selectedSlot.current, file)
        }}
      />

      <div className="machine-photos-slots">
        {slots.map((slot, index) => {
          const image = item?.images[index]
          return (
            <button
              className="machine-photo-slot"
              type="button"
              key={slot}
              disabled={!item || isUploading || isBusy}
              onClick={() => {
                selectedSlot.current = index
                fileInput.current?.click()
              }}
            >
              {image
                ? <PhotoPreview src={image.url} />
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
