import { useRef, useState } from 'react'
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
  const { workers, status, editsById, editWorker, deleteWorker } = draft
  const [requestedPage, setPage] = useState(0)
  const [workerToDelete, setWorkerToDelete] = useState<{ code: string; name: string }>()
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteFailed, setDeleteFailed] = useState(false)
  const deleteDialog = useRef<HTMLDialogElement>(null)
  const workersHeading = useRef<HTMLHeadingElement>(null)
  const pageCount = Math.max(1, Math.ceil(workers.length / rowsPerPage))
  const page = Math.min(requestedPage, pageCount - 1)
  const firstRow = page * rowsPerPage

  function openDeleteDialog(code: string, name: string) {
    setWorkerToDelete({ code, name })
    setDeleteFailed(false)
    deleteDialog.current?.showModal()
  }

  async function confirmDelete() {
    if (!workerToDelete || isDeleting) return

    setIsDeleting(true)
    setDeleteFailed(false)
    try {
      await deleteWorker(workerToDelete.code)
      deleteDialog.current?.close()
      workersHeading.current?.focus()
    } catch {
      setDeleteFailed(true)
    } finally {
      setIsDeleting(false)
    }
  }

  const workersList = (
    <section className="workers-card" aria-labelledby="workers-heading" inert={isSaving}>
      <h2 id="workers-heading" ref={workersHeading} tabIndex={-1}>
        <Icon name="people" />
        لیست کارکنان
      </h2>
      <div className="workers-table-frame">
        <table className="workers-table" aria-labelledby="workers-heading">
          <thead>
            <tr>
              <th scope="col">نام</th>
              <th scope="col">وضعیت</th>
              <th scope="col">ساعت ورود</th>
              <th scope="col">ساعت خروج</th>
              <th scope="col">ساعات کل</th>
              <th scope="col">حذف</th>
            </tr>
          </thead>
          <tbody>
            {status && <tr><td colSpan={6} role="status">{status}</td></tr>}
            {workers.slice(firstRow, firstRow + rowsPerPage).map((worker) => {
              const { id, code, enterDates, exitDates } = worker
              const edits = editsById[id]
              const fullName = edits?.fullName ?? workerFullName(worker)
              const deleteName = fullName.trim() || workerFullName(worker).trim() || code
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
                        value={fullName}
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
                  <td>
                    <button
                      type="button"
                      className="worker-delete"
                      aria-label={`حذف ${deleteName}`}
                      onClick={() => openDeleteDialog(code, deleteName)}
                    >
                      حذف
                    </button>
                  </td>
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
      <dialog
        ref={deleteDialog}
        className="worker-delete-dialog"
        aria-labelledby="worker-delete-heading"
        aria-describedby="worker-delete-description"
        onCancel={(event) => { if (isDeleting) event.preventDefault() }}
      >
        <h2 id="worker-delete-heading">حذف کارکن</h2>
        <p id="worker-delete-description">آیا می‌خواهید «{workerToDelete?.name}» را از گزارش این روز حذف کنید؟</p>
        {deleteFailed && <p role="alert">حذف کارکن انجام نشد. دوباره تلاش کنید.</p>}
        <div className="worker-delete-actions">
          <button type="button" disabled={isDeleting} onClick={() => deleteDialog.current?.close()}>خیر</button>
          <button type="button" className="worker-delete" disabled={isDeleting} onClick={() => void confirmDelete()}>
            {isDeleting ? 'در حال حذف…' : 'بله'}
          </button>
        </div>
      </dialog>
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
