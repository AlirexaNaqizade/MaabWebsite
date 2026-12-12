import { useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import './machine-card.css'

type MachineStatus = 'active' | 'idle' | 'broken'

export function MachineCard() {
  const [status, setStatus] = useState<MachineStatus>('active')

  return (
    <section className="machine-card" aria-labelledby="machine-card-heading">
      <header className="machine-card-header">
        <h2 id="machine-card-heading"><Icon name="truck" /> ماشین‌آلات</h2>
        <bdi className="machine-card-tag" dir="ltr">Machine-2</bdi>
        <button className="machine-card-add" type="button" disabled>
          <Icon name="plus" /> افزودن
        </button>
      </header>

      <div className="machine-card-pagination">
        <button className="machine-card-arrow" type="button" aria-label="دستگاه قبلی" disabled>
          <Icon name="chevronRight" />
        </button>
        <div className="machine-card-position">
          <span aria-label="دستگاه ۲ از ۳">۲ / ۳</span>
          <button className="machine-card-delete" type="button" aria-label="حذف دستگاه" disabled>
            <Icon name="trash" />
          </button>
        </div>
        <button className="machine-card-arrow" type="button" aria-label="دستگاه بعدی" disabled>
          <Icon name="chevronLeft" />
        </button>
      </div>

      <dl className="machine-card-details">
        <div className="machine-card-field machine-card-field--name">
          <dt>
            <label htmlFor="machine-name">نام دستگاه</label>
            <Icon name="truck" />
          </dt>
          <dd>
            <input id="machine-name" type="text" placeholder="نام دستگاه را وارد کنید" />
          </dd>
        </div>
        <div className="machine-card-field">
          <dt>
            <label htmlFor="machine-operator-name">نام اپراتور</label>
            <Icon name="person" />
          </dt>
          <dd>
            <input id="machine-operator-name" type="text" placeholder="نام اپراتور را وارد کنید" />
          </dd>
        </div>
      </dl>

      <fieldset className="machine-card-status">
        <legend>وضعیت دستگاه</legend>
        <div className="machine-card-status-options">
          <button
            className="machine-card-status-option"
            type="button"
            aria-pressed={status === 'active'}
            onClick={() => setStatus('active')}
          >
            <Icon name="circleCheck" /> فعال
          </button>
          <button
            className="machine-card-status-option"
            type="button"
            data-status="idle"
            aria-pressed={status === 'idle'}
            onClick={() => setStatus('idle')}
          >
            <Icon name="circlePause" /> غیرفعال
          </button>
          <button
            className="machine-card-status-option"
            type="button"
            data-status="broken"
            aria-pressed={status === 'broken'}
            onClick={() => setStatus('broken')}
          >
            <Icon name="triangleAlert" /> خراب
          </button>
        </div>
      </fieldset>

      <section className="machine-card-runtime" aria-labelledby="machine-card-runtime-heading">
        <h3 id="machine-card-runtime-heading">ساعت کارکرد <Icon name="clock" /></h3>
        <dl className="machine-card-runtime-values">
          <div>
            <dt><label htmlFor="machine-runtime-hours">ساعت</label></dt>
            <dd><input id="machine-runtime-hours" type="text" inputMode="numeric" /></dd>
          </div>
          <div>
            <dt><label htmlFor="machine-runtime-minutes">دقیقه</label></dt>
            <dd><input id="machine-runtime-minutes" type="text" inputMode="numeric" /></dd>
          </div>
        </dl>
      </section>

      <dl className="machine-card-details">
        <div className="machine-card-field">
          <dt>
            <label htmlFor="machine-location">محل استقرار</label>
            <Icon name="location" />
          </dt>
          <dd>
            <input id="machine-location" type="text" placeholder="محل استقرار دستگاه را وارد کنید" />
          </dd>
        </div>
        <div className="machine-card-field machine-card-field--description">
          <dt>
            <label htmlFor="machine-description">شرح عملکرد / کاربری</label>
            <Icon name="document" />
          </dt>
          <dd>
            <textarea
              id="machine-description"
              rows={3}
              placeholder="نحوه استفاده از دستگاه را بنویسید…"
            />
          </dd>
        </div>
      </dl>
    </section>
  )
}
