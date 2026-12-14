import { Icon } from '@/shared/components/Icon'
import type { ComponentProps } from 'react'
import { assetStatus } from './reportAssetDraft'
import type { ReportAssetItem, ReportAssetFields } from './reportAssetDraft'
import './machine-card.css'

const pageNumberFormat = new Intl.NumberFormat('fa-IR')

interface ReportAssetCardProps {
  title: string
  icon: ComponentProps<typeof Icon>['name']
  tag: string
  item: ReportAssetItem | undefined
  pageIndex: number
  total: number
  onAdd: () => void
  onDelete: () => void | Promise<void>
  onPageChange: (offset: number) => void
  onUpdate: (changes: Partial<ReportAssetFields>) => void
  isBusy?: boolean
  deleteDisabled?: boolean
}

export function ReportAssetCard({
  title, icon, tag, item, pageIndex, total, onAdd, onDelete, onPageChange, onUpdate, isBusy, deleteDisabled,
}: ReportAssetCardProps) {
  const pageNumber = pageNumberFormat.format(pageIndex + 1)
  const totalPages = pageNumberFormat.format(total)

  if (!item) return null

  return (
    <section className="machine-card" aria-labelledby="machine-card-heading" inert={isBusy}>
      <header className="machine-card-header">
        <h2 id="machine-card-heading"><Icon name={icon} /> {title}</h2>
        <bdi className="machine-card-tag" dir="ltr">{tag}-{pageIndex + 1}</bdi>
        <button className="machine-card-add" type="button" onClick={onAdd}>
          <Icon name="plus" /> افزودن
        </button>
      </header>

      <div className="machine-card-pagination">
        <button
          className="machine-card-arrow"
          type="button"
          aria-label="دستگاه قبلی"
          disabled={pageIndex === 0}
          onClick={() => onPageChange(-1)}
        >
          <Icon name="chevronRight" />
        </button>
        <div className="machine-card-position">
          <span role="status" aria-label={`دستگاه ${pageNumber} از ${totalPages}`}>
            {pageNumber} / {totalPages}
          </span>
          <button
            className="machine-card-delete"
            type="button"
            aria-label="حذف دستگاه"
            disabled={deleteDisabled}
            onClick={() => void onDelete()}
          >
            <Icon name="trash" />
          </button>
        </div>
        <button
          className="machine-card-arrow"
          type="button"
          aria-label="دستگاه بعدی"
          disabled={pageIndex === total - 1}
          onClick={() => onPageChange(1)}
        >
          <Icon name="chevronLeft" />
        </button>
      </div>

      <dl className="machine-card-details">
        <div className="machine-card-field machine-card-field--name">
          <dt>
            <label htmlFor="machine-name">نام دستگاه</label>
            <Icon name={icon} />
          </dt>
          <dd>
            <input
              id="machine-name"
              type="text"
              placeholder="نام دستگاه را وارد کنید"
              value={item.name}
              onChange={event => onUpdate({ name: event.target.value })}
            />
          </dd>
        </div>
        <div className="machine-card-field">
          <dt>
            <label htmlFor="machine-operator-name">نام اپراتور</label>
            <Icon name="person" />
          </dt>
          <dd>
            <input
              id="machine-operator-name"
              type="text"
              placeholder="نام اپراتور را وارد کنید"
              value={item.operatorName}
              onChange={event => onUpdate({ operatorName: event.target.value })}
            />
          </dd>
        </div>
      </dl>

      <fieldset className="machine-card-status">
        <legend>وضعیت دستگاه</legend>
        <div className="machine-card-status-options">
          <button
            className="machine-card-status-option"
            type="button"
            aria-pressed={item.status === assetStatus.active}
            onClick={() => onUpdate({ status: assetStatus.active })}
          >
            <Icon name="circleCheck" /> فعال
          </button>
          <button
            className="machine-card-status-option"
            type="button"
            data-status="idle"
            aria-pressed={item.status === assetStatus.idle}
            onClick={() => onUpdate({ status: assetStatus.idle })}
          >
            <Icon name="circlePause" /> غیرفعال
          </button>
          <button
            className="machine-card-status-option"
            type="button"
            data-status="broken"
            aria-pressed={item.status === assetStatus.broken}
            onClick={() => onUpdate({ status: assetStatus.broken })}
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
            <dd>
              <input
                id="machine-runtime-hours"
                type="text"
                inputMode="numeric"
                value={item.hours}
                onChange={event => onUpdate({ hours: event.target.value })}
              />
            </dd>
          </div>
          <div>
            <dt><label htmlFor="machine-runtime-minutes">دقیقه</label></dt>
            <dd>
              <input
                id="machine-runtime-minutes"
                type="text"
                inputMode="numeric"
                value={item.minutes}
                onChange={event => onUpdate({ minutes: event.target.value })}
              />
            </dd>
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
            <input
              id="machine-location"
              type="text"
              placeholder="محل استقرار دستگاه را وارد کنید"
              value={item.location}
              onChange={event => onUpdate({ location: event.target.value })}
            />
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
              value={item.description}
              onChange={event => onUpdate({ description: event.target.value })}
            />
          </dd>
        </div>
      </dl>
    </section>
  )
}
