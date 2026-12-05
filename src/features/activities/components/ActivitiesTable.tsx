import { useEffect, useEffectEvent, useState } from 'react'
import { getProjectIncompleteTasks } from '../activitiesApi'
import type { ProjectTask } from '../activitiesApi'
import { activityStatusLabels } from '../constants'
import type { Activity } from '../constants'
import type { ActivitiesDraft } from '../useActivitiesDraft'
import { ActivityProgressPanel } from './ActivityProgressPanel'

type ActivityStatus = keyof typeof activityStatusLabels

const nextActivityStatus: Record<ActivityStatus, ActivityStatus> = {
  planned: 'active',
  active: 'stopped',
  stopped: 'done',
  done: 'planned',
}

const rowsPerPage = 5

// Running, Scheduled, Stopped, Done in the backend TaskStatus enum.
const taskStatuses: readonly ActivityStatus[] = ['active', 'planned', 'stopped', 'done']

export function ActivitiesTable({ draft }: { draft: ActivitiesDraft }) {
  const {
    activities, setActivities, initializeActivities, page, setPage,
    selectedRow, setSelectedRow, progressByRow, updateProgress,
  } = draft
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  const applyTasks = useEffectEvent((tasks: ProjectTask[]) => {
    const rows = tasks.map(({ code, title, description, status, progress }): Activity => ({
      code,
      description: title.trim() || description,
      status: taskStatuses[status] ?? 'planned',
      progress: Math.max(0, Math.min(100, progress)),
    }))
    initializeActivities(JSON.stringify(tasks), rows)
    setLoadStatus('ready')
  })

  useEffect(() => {
    if (loadStatus !== 'loading') return

    const controller = new AbortController()
    void getProjectIncompleteTasks(controller.signal).then((tasks) => {
      if (!controller.signal.aborted) applyTasks(tasks)
    }).catch(() => {
      if (!controller.signal.aborted) setLoadStatus('failed')
    })

    return () => controller.abort()
  }, [loadStatus])

  if (loadStatus !== 'ready' || activities === null) {
    return (
      <div className="activities-card">
        {loadStatus === 'failed' ? (
          <>
            <p role="alert">دریافت فعالیت‌های پروژه انجام نشد.</p>
            <button type="button" onClick={() => setLoadStatus('loading')}>تلاش دوباره</button>
          </>
        ) : <p role="status">در حال دریافت فعالیت‌های پروژه…</p>}
      </div>
    )
  }

  const firstRow = page * rowsPerPage
  const pageActivities = activities.slice(firstRow, firstRow + rowsPerPage)
  const hasNextPage = firstRow + rowsPerPage < activities.length

  function updateActivity(row: number, update: (activity: Activity) => Activity) {
    setActivities((currentActivities) => currentActivities?.map((activity, index) =>
      index === row ? update(activity) : activity,
    ) ?? null)
  }

  return (
    <>
      <div className="activities-card">
        <table className="activities-table">
          <caption>جدول فعالیت‌ها</caption>
          <thead>
            <tr>
              <th scope="col">کد فنی</th>
              <th scope="col">عنوان فعالیت</th>
              <th scope="col">وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {activities.length === 0 && (
              <tr><td colSpan={3}>فعالیت ناتمامی برای این پروژه وجود ندارد.</td></tr>
            )}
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
                      readOnly
                      dir="auto"
                      size={7}
                    />
                  </th>
                  <td>
                    <textarea
                      className="activity-description"
                      aria-label={`عنوان فعالیت ${rowLabel}`}
                      value={description}
                      readOnly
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
        <button type="button" aria-label="صفحه بعد" disabled={!hasNextPage} onClick={() => setPage(page + 1)}>
          <span aria-hidden="true">‹</span>
        </button>
      </nav>
      <ActivityProgressPanel
        rows={pageActivities}
        firstRow={firstRow}
        selectedRow={selectedRow}
        onSelectionChange={setSelectedRow}
        progressByRow={progressByRow}
        onProgressChange={updateProgress}
      />
    </>
  )
}
