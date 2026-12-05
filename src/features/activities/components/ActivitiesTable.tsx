import { useEffect, useEffectEvent, useState } from 'react'
import { loadLastProjectDay } from '@/shared/project-day'
import type { DayTaskItem, ProjectDay } from '@/shared/project-day'
import { activityStatusLabels, initialActivities } from '../constants'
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

const rowsPerPage = initialActivities.length

// Running, Scheduled, Stopped, Done in the backend TaskStatus enum.
const dayTaskStatuses: readonly ActivityStatus[] = ['active', 'planned', 'stopped', 'done']

function toActivity({ description, status, progress }: DayTaskItem): Activity {
  return {
    code: '',
    description,
    status: dayTaskStatuses[status] ?? 'planned',
    progress: Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0,
  }
}

export function ActivitiesTable({ draft }: { draft: ActivitiesDraft }) {
  const {
    activities, setActivities, initializeActivities, page, setPage,
    selectedRow, setSelectedRow, progressByRow, updateProgress,
  } = draft
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  const applyProjectDay = useEffectEvent((day: ProjectDay | null) => {
    const rows = day?.tasks.length ? day.tasks.map(toActivity) : initialActivities
    initializeActivities(day?.id ?? null, rows)
    setLoadStatus('ready')
  })

  useEffect(() => {
    if (loadStatus !== 'loading') return

    let active = true
    void loadLastProjectDay().then((day) => {
      if (active) applyProjectDay(day)
    }).catch(() => {
      if (active) setLoadStatus('failed')
    })

    return () => { active = false }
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
  const canAdvance = hasNextPage || (pageActivities.length === rowsPerPage && pageActivities.every(
    ({ code, description }) => code.trim() !== '' && description.trim() !== '',
  ))

  function goToNextPage() {
    if (!hasNextPage) {
      const newRows = Array.from({ length: rowsPerPage }, () => ({
        code: '', description: '', status: 'planned' as const,
      }))
      setActivities((current) => current && [...current, ...newRows])
    }
    setPage(page + 1)
  }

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
                      placeholder="C-101"
                      value={code}
                      onChange={({ target: { value } }) => updateActivity(row, (activity) => ({ ...activity, code: value }))}
                      dir="auto"
                      size={7}
                    />
                  </th>
                  <td>
                    <textarea
                      className="activity-description"
                      aria-label={`عنوان فعالیت ${rowLabel}`}
                      placeholder="مثلاً اجرای فونداسیون"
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
