import { useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import { workerGroupLabels, workersByGroup } from '../constants'
import type { WorkerGroup } from '../constants'

const rowsPerPage = 6

type ShiftTimes = { arrival: string; departure: string }

function minutesSinceMidnight(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function formatShiftTotal({ arrival, departure }: ShiftTimes) {
  if (!arrival || !departure) return '0:00'

  const minutesPerDay = 24 * 60
  const elapsed = (minutesSinceMidnight(departure) - minutesSinceMidnight(arrival) + minutesPerDay) % minutesPerDay
  return `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`
}

export function WorkersList() {
  const [group, setGroup] = useState<WorkerGroup>('direct')
  const [page, setPage] = useState(0)
  const [attendance, setAttendance] = useState<Partial<Record<string, boolean>>>({})
  const [editedNames, setEditedNames] = useState<Partial<Record<string, string>>>({})
  const [editedTimes, setEditedTimes] = useState<Partial<Record<string, Partial<ShiftTimes>>>>({})
  const workers = workersByGroup[group]
  const pageCount = Math.ceil(workers.length / rowsPerPage)
  const firstRow = page * rowsPerPage

  function changeGroup(value: string) {
    if (value === 'direct' || value === 'contractor') {
      setGroup(value)
      setPage(0)
    }
  }

  const workersList = (
    <section className="workers-card" aria-labelledby="workers-heading">
      <h1 id="workers-heading">
        <Icon name="people" />
        لیست کارکنان
      </h1>
      <select
        className="workers-group-select"
        aria-label="گروه کارکنان"
        value={group}
        onChange={({ target }) => changeGroup(target.value)}
      >
        {Object.entries(workerGroupLabels).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <div className="workers-table-frame">
        <table className="workers-table" aria-label={workerGroupLabels[group]}>
          <thead>
            <tr>
              <th scope="col">نام</th>
              <th scope="col">وضعیت</th>
              <th scope="col">ساعت ورود</th>
              <th scope="col">ساعت خروج</th>
              <th scope="col">ساعات کل</th>
            </tr>
          </thead>
          <tbody>
            {workers.slice(firstRow, firstRow + rowsPerPage).map(({ name: originalName, shift }) => {
              const workerKey = `${group}:${originalName}`
              const isPresent = attendance[workerKey] ?? Boolean(shift)
              const timeEdits = editedTimes[workerKey]
              const times = {
                arrival: timeEdits?.arrival ?? shift?.arrival ?? '',
                departure: timeEdits?.departure ?? shift?.departure ?? '',
              }

              return (
                <tr key={workerKey}>
                  <th scope="row">
                    <span className="worker-name">
                      <Icon name="person" />
                      <input
                        type="text"
                        aria-label="نام کارکن"
                        placeholder="نام را وارد کنید"
                        value={editedNames[workerKey] ?? originalName}
                        onChange={({ target: { value } }) => setEditedNames((current) => ({
                          ...current,
                          [workerKey]: value,
                        }))}
                      />
                    </span>
                  </th>
                  <td>
                    <button
                      type="button"
                      className={isPresent ? 'worker-status' : 'worker-status worker-status--absent'}
                      onClick={() => setAttendance((current) => ({
                        ...current,
                        [workerKey]: !(current[workerKey] ?? Boolean(shift)),
                      }))}
                    >
                      {isPresent ? 'حاضر' : 'غایب'}
                    </button>
                  </td>
                  {(['arrival', 'departure'] as const).map((field) => (
                    <td key={field} dir="ltr">
                      <input
                        type="time"
                        className="worker-time"
                        aria-label={field === 'arrival' ? 'ساعت ورود' : 'ساعت خروج'}
                        value={times[field]}
                        onChange={({ target: { value } }) => setEditedTimes((current) => ({
                          ...current,
                          [workerKey]: { ...current[workerKey], [field]: value },
                        }))}
                      />
                    </td>
                  ))}
                  <td dir="ltr">{timeEdits ? formatShiftTotal(times) : shift?.total ?? '0:00'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <nav className="workers-pagination" aria-label="صفحه‌بندی کارکنان">
        <div className="workers-pagination-buttons">
          <button type="button" aria-label="صفحه قبل" disabled={page === 0} onClick={() => setPage(page - 1)}>
            <span aria-hidden="true">→</span>
          </button>
          <button type="button" aria-label="صفحه بعد" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>
            <span aria-hidden="true">←</span>
          </button>
        </div>
        <span className="workers-page-number" aria-live="polite">
          صفحه {(page + 1).toLocaleString('fa-IR')} از {pageCount.toLocaleString('fa-IR')}
        </span>
      </nav>
    </section>
  )

  return (
    <>
      {workersList}
      <section className="workers-card daily-report" aria-labelledby="daily-report-heading">
        <h2 id="daily-report-heading">
          <label htmlFor="daily-report-description">
            <Icon name="document" />
            گزارش کلی روزانه
          </label>
        </h2>
        <textarea
          id="daily-report-description"
          name="dailyReportDescription"
          rows={5}
          placeholder="یادداشت‌ها و گزارش کلی فعالیت روزانه را اینجا وارد کنید…"
        />
      </section>
    </>
  )
}
