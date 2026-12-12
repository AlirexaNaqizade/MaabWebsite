import { useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import './machine-card.css'

type MachineStatus = 'active' | 'idle' | 'broken'

type MachineDraft = {
  name: string
  operatorName: string
  status: MachineStatus
  hours: string
  minutes: string
  location: string
  description: string
}

const emptyMachine: MachineDraft = {
  name: '',
  operatorName: '',
  status: 'active',
  hours: '',
  minutes: '',
  location: '',
  description: '',
}

const pageNumberFormat = new Intl.NumberFormat('fa-IR')

export function MachineCard() {
  const [{ machines, pageIndex }, setPagination] = useState({
    machines: [emptyMachine],
    pageIndex: 0,
  })
  const machine = machines[pageIndex]
  const pageNumber = pageNumberFormat.format(pageIndex + 1)
  const totalPages = pageNumberFormat.format(machines.length)

  function addMachine() {
    setPagination(current => ({
      machines: [...current.machines, emptyMachine],
      pageIndex: current.machines.length,
    }))
  }

  function deleteMachine() {
    setPagination(current => {
      if (current.machines.length === 1) {
        return { machines: [emptyMachine], pageIndex: 0 }
      }

      const remainingMachines = current.machines.filter((_, index) => index !== current.pageIndex)
      return {
        machines: remainingMachines,
        pageIndex: Math.min(current.pageIndex, remainingMachines.length - 1),
      }
    })
  }

  function changePage(offset: number) {
    setPagination(current => ({
      ...current,
      pageIndex: Math.max(0, Math.min(current.machines.length - 1, current.pageIndex + offset)),
    }))
  }

  function updateMachine(changes: Partial<MachineDraft>) {
    setPagination(current => ({
      ...current,
      machines: current.machines.map((draft, index) =>
        index === pageIndex ? { ...draft, ...changes } : draft,
      ),
    }))
  }

  return (
    <section className="machine-card" aria-labelledby="machine-card-heading">
      <header className="machine-card-header">
        <h2 id="machine-card-heading"><Icon name="truck" /> ماشین‌آلات</h2>
        <bdi className="machine-card-tag" dir="ltr">Machine-{pageIndex + 1}</bdi>
        <button className="machine-card-add" type="button" onClick={addMachine}>
          <Icon name="plus" /> افزودن
        </button>
      </header>

      <div className="machine-card-pagination">
        <button
          className="machine-card-arrow"
          type="button"
          aria-label="دستگاه قبلی"
          disabled={pageIndex === 0}
          onClick={() => changePage(-1)}
        >
          <Icon name="chevronRight" />
        </button>
        <div className="machine-card-position">
          <span role="status" aria-label={`دستگاه ${pageNumber} از ${totalPages}`}>
            {pageNumber} / {totalPages}
          </span>
          <button className="machine-card-delete" type="button" aria-label="حذف دستگاه" onClick={deleteMachine}>
            <Icon name="trash" />
          </button>
        </div>
        <button
          className="machine-card-arrow"
          type="button"
          aria-label="دستگاه بعدی"
          disabled={pageIndex === machines.length - 1}
          onClick={() => changePage(1)}
        >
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
            <input
              id="machine-name"
              type="text"
              placeholder="نام دستگاه را وارد کنید"
              value={machine.name}
              onChange={event => updateMachine({ name: event.target.value })}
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
              value={machine.operatorName}
              onChange={event => updateMachine({ operatorName: event.target.value })}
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
            aria-pressed={machine.status === 'active'}
            onClick={() => updateMachine({ status: 'active' })}
          >
            <Icon name="circleCheck" /> فعال
          </button>
          <button
            className="machine-card-status-option"
            type="button"
            data-status="idle"
            aria-pressed={machine.status === 'idle'}
            onClick={() => updateMachine({ status: 'idle' })}
          >
            <Icon name="circlePause" /> غیرفعال
          </button>
          <button
            className="machine-card-status-option"
            type="button"
            data-status="broken"
            aria-pressed={machine.status === 'broken'}
            onClick={() => updateMachine({ status: 'broken' })}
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
                value={machine.hours}
                onChange={event => updateMachine({ hours: event.target.value })}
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
                value={machine.minutes}
                onChange={event => updateMachine({ minutes: event.target.value })}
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
              value={machine.location}
              onChange={event => updateMachine({ location: event.target.value })}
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
              value={machine.description}
              onChange={event => updateMachine({ description: event.target.value })}
            />
          </dd>
        </div>
      </dl>
    </section>
  )
}
