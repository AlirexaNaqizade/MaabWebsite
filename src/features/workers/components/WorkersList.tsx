import { useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import type { WorkersDraft } from '../useWorkersDraft'
import { formatWorkerTime, workerAttendance, workerFullName } from '../workerEdits'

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

export function WorkersList({ draft, isSaving }: { draft: WorkersDraft; isSaving: boolean }) {
  const { workers, status, editsById, editWorker } = draft
  const [page, setPage] = useState(0)
  const pageCount = Math.max(1, Math.ceil(workers.length / rowsPerPage))
  const firstRow = page * rowsPerPage

  const workersList = (
    <section className="workers-card" aria-labelledby="workers-heading" inert={isSaving}>
      <h1 id="workers-heading">
        <Icon name="people" />
        لیست کارکنان
      </h1>
      <div className="workers-table-frame">
        <table className="workers-table" aria-labelledby="workers-heading">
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
            {status && <tr><td colSpan={5} role="status">{status}</td></tr>}
            {workers.slice(firstRow, firstRow + rowsPerPage).map((worker) => {
              const { id, enterDates, exitDates } = worker
              const edits = editsById[id]
              const isPresent = edits?.isPresent ?? workerAttendance(worker)
              const attendanceLabel = isPresent === undefined ? 'ثبت نشده' : isPresent ? 'حاضر' : 'غایب'
              const times = {
                arrival: edits?.arrival ?? formatWorkerTime(enterDates),
                departure: edits?.departure ?? formatWorkerTime(exitDates),
              }

              return (
                <tr key={id}>
                  <th scope="row">
                    <span className="worker-name">
                      <Icon name="person" />
                      <input
                        type="text"
                        aria-label="نام کارکن"
                        placeholder="نام را وارد کنید"
                        value={edits?.fullName ?? workerFullName(worker)}
                        onChange={({ target: { value } }) => editWorker(id, { fullName: value })}
                      />
                    </span>
                  </th>
                  <td>
                    <button
                      type="button"
                      className={isPresent ? 'worker-status' : 'worker-status worker-status--absent'}
                      onClick={() => editWorker(id, { isPresent: !isPresent })}
                    >
                      {attendanceLabel}
                    </button>
                  </td>
                  {(['arrival', 'departure'] as const).map((field) => (
                    <td key={field} dir="ltr">
                      <input
                        type="time"
                        className="worker-time"
                        aria-label={field === 'arrival' ? 'ساعت ورود' : 'ساعت خروج'}
                        value={times[field]}
                        onChange={({ target: { value } }) => editWorker(id, { [field]: value })}
                      />
                    </td>
                  ))}
                  <td dir="ltr">{formatShiftTotal(times)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {workers.length > 0 && <nav className="workers-pagination" aria-label="صفحه‌بندی کارکنان">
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
      </nav>}
    </section>
  )

  return (
    <>
      {workersList}
      <section className="workers-card daily-report" aria-labelledby="daily-report-heading" inert={isSaving}>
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
