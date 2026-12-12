import { Icon } from '@/shared/components/Icon'
import './machine-card.css'

export function MachinePhotosCard() {
  return (
    <section className="machine-card machine-photos-card" aria-labelledby="machine-photos-heading">
      <header className="machine-photos-header">
        <h2 id="machine-photos-heading">تصاویر ماشین‌آلات کارگاه</h2>
        <span aria-label="۰ تصویر از ۲ تصویر">۰ / ۲</span>
      </header>

      <p className="machine-photos-hint">آیتم مرتبط با تصویر را انتخاب کنید:</p>

      <div className="machine-photos-slots">
        {['Pic-1', 'Pic-2'].map((slot) => (
          <button className="machine-photo-slot" type="button" key={slot} disabled>
            <span className="machine-photo-icon"><Icon name="camera" /></span>
            <bdi dir="ltr">{slot}</bdi>
            <span className="machine-photo-hint">عکاسی / انتخاب</span>
          </button>
        ))}
      </div>
    </section>
  )
}
