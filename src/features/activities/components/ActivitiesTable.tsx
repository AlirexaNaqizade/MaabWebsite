import { useState } from 'react'
import { activityStatusLabels, exampleActivities } from '../constants'

type ActivityStatus = keyof typeof activityStatusLabels

const nextActivityStatus: Record<ActivityStatus, ActivityStatus> = {
  planned: 'active',
  active: 'stopped',
  stopped: 'planned',
}

const rowsPerPage = exampleActivities.length

export function ActivitiesTable() {
  const [activities, setActivities] = useState(exampleActivities)
  const [page, setPage] = useState(0)
  const [selectedRow, setSelectedRow] = useState<number | null>(null)
  const firstRow = page * rowsPerPage
  const pageActivities = activities.slice(firstRow, firstRow + rowsPerPage)
  const canAdvance = pageActivities.every(
    ({ code, description }) => code.trim() !== '' && description.trim() !== '',
  )

  function goToNextPage() {
    if (firstRow + rowsPerPage === activities.length) {
      const newRows = Array.from({ length: rowsPerPage }, () => ({
        code: '', description: '', status: 'planned' as const,
      }))
      setActivities([...activities, ...newRows])
    }
    setPage(page + 1)
  }

  function updateActivity(row: number, update: (activity: typeof activities[number]) => typeof activities[number]) {
    setActivities((currentActivities) => currentActivities.map((activity, index) =>
      index === row ? update(activity) : activity,
    ))
  }

  return (
    <>
      <div className="activities-card">
        <table className="activities-table">
          <caption>جدول فعالیت‌ها</caption>
          <thead>
            <tr>
              <th scope="col">کد فنی</th>
              <th scope="col">شرح فعالیت</th>
              <th scope="col">وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {pageActivities.map(({ code, description, status }, offset) => {
              const row = firstRow + offset
              const rowLabel = `ردیف ${row + 1}`

              return (
                <tr key={row}>
                  <th scope="row">
                    <input
                      className="activity-code"
                      type="text"
                      aria-label={`کد فنی ${rowLabel}`}
                      value={code}
                      onChange={({ target: { value } }) => updateActivity(row, (activity) => ({ ...activity, code: value }))}
                      dir="auto"
                      size={7}
                    />
                  </th>
                  <td>
                    <textarea
                      className="activity-description"
                      aria-label={`شرح فعالیت ${rowLabel}`}
                      value={description}
                      onChange={({ target: { value } }) => updateActivity(row, (activity) => ({ ...activity, description: value }))}
                      rows={2}
                      cols={1}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`activity-status activity-status--${status}`}
                      aria-label={`تغییر وضعیت ${rowLabel}، ${activityStatusLabels[status]}`}
                      onClick={() => updateActivity(row, (activity) => ({ ...activity, status: nextActivityStatus[activity.status] }))}
                    >
                      {Object.entries(activityStatusLabels).map(([value, label]) => (
                        <span
                          key={value}
                          className="activity-status-label"
                          data-current={value === status}
                          aria-hidden="true"
                        >
                          {label}
                        </span>
                      ))}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <nav className="activities-pagination" aria-label="صفحه‌بندی فعالیت‌ها">
        <button type="button" aria-label="صفحه قبل" disabled={page === 0} onClick={() => setPage(page - 1)}>
          <span aria-hidden="true">›</span>
        </button>
        <span aria-live="polite">صفحه {(page + 1).toLocaleString('fa-IR')}</span>
        <button type="button" aria-label="صفحه بعد" disabled={!canAdvance} onClick={goToNextPage}>
          <span aria-hidden="true">‹</span>
        </button>
      </nav>
      <ul className="activities-checklist" aria-label="انتخاب فعالیت‌ها">
        {pageActivities.map(({ description }, offset) => {
          const row = firstRow + offset

          return (
            <li key={row}>
              <label>
                <input
                  type="checkbox"
                  checked={selectedRow === row}
                  onChange={({ target: { checked } }) => setSelectedRow(checked ? row : null)}
                />
                <span dir="auto">{description.trim() || `ردیف ${(row + 1).toLocaleString('fa-IR')}`}</span>
              </label>
            </li>
          )
        })}
      </ul>
    </>
  )
}
