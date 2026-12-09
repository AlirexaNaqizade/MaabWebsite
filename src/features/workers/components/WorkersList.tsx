import { useEffect, useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import type { DayWorker } from '@/shared/project-day'
import { getDayWorkers, isDayWorker } from '../workerApi'

const rowsPerPage = 6
const projectTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tehran',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

type ShiftTimes = { arrival: string; departure: string }

function formatWorkerTime(timestamp: string | null) {
  if (!timestamp) return ''

  const time = Date.parse(timestamp)
  return Number.isNaN(time) ? '' : projectTimeFormatter.format(time)
}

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

export function WorkersList({ dayId, addedWorker }: { dayId: string | undefined; addedWorker?: unknown }) {
  const [dayWorkers, setDayWorkers] = useState<DayWorker[]>()
  const [loadError, setLoadError] = useState(false)
  const [page, setPage] = useState(0)
  const [attendance, setAttendance] = useState<Partial<Record<string, boolean>>>({})
  const [editedNames, setEditedNames] = useState<Partial<Record<string, string>>>({})
  const [editedTimes, setEditedTimes] = useState<Partial<Record<string, Partial<ShiftTimes>>>>({})
  const workers = dayId && isDayWorker(addedWorker)
    ? [
        dayWorkers?.find(({ id }) => id === addedWorker.id) ?? addedWorker,
        ...(dayWorkers?.filter(({ id }) => id !== addedWorker.id) ?? []),
      ]
    : dayWorkers ?? []
  const pageCount = Math.max(1, Math.ceil(workers.length / rowsPerPage))
  const firstRow = page * rowsPerPage

  useEffect(() => {
    if (!dayId) return

    const controller = new AbortController()
    void getDayWorkers(dayId, controller.signal).then((workers) => {
      if (!controller.signal.aborted) setDayWorkers(workers)
    }, () => {
      if (!controller.signal.aborted) setLoadError(true)
    })
    return () => controller.abort()
  }, [dayId])

  const status = !dayId
    ? 'برای مشاهده کارکنان، ابتدا گزارش روزانه را ثبت کنید.'
    : loadError
      ? 'دریافت لیست کارکنان انجام نشد.'
      : dayWorkers === undefined
        ? 'در حال دریافت لیست کارکنان…'
        : workers.length === 0 ? 'کارکنی برای این روز ثبت نشده است.' : ''

  const workersList = (
    <section className="workers-card" aria-labelledby="workers-heading">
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
            {workers.slice(firstRow, firstRow + rowsPerPage).map(({ id: workerKey, name, familyName, enterDates, exitDates }) => {
              const originalName = [name, familyName].filter(Boolean).join(' ')
              const hasRecordedTime = enterDates || exitDates ? true : undefined
              const isPresent = attendance[workerKey] ?? hasRecordedTime
              const attendanceLabel = isPresent === undefined ? 'ثبت نشده' : isPresent ? 'حاضر' : 'غایب'
              const timeEdits = editedTimes[workerKey]
              const times = {
                arrival: timeEdits?.arrival ?? formatWorkerTime(enterDates),
                departure: timeEdits?.departure ?? formatWorkerTime(exitDates),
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
                        [workerKey]: !(current[workerKey] ?? hasRecordedTime),
                      }))}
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
                        onChange={({ target: { value } }) => setEditedTimes((current) => ({
                          ...current,
                          [workerKey]: { ...current[workerKey], [field]: value },
                        }))}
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
