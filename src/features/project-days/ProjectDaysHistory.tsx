import { useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import { ProjectDayDetails } from './ProjectDayDetails'
import { useProjectDays } from './useProjectDays'
import './project-days.css'

const dates = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  dateStyle: 'full',
  timeZone: 'UTC',
})

function formatReportDate(value: string) {
  // ProjectDay.Date stores the project's local calendar date.
  return dates.format(Date.parse(value.slice(0, 10)))
}

export function ProjectDaysHistory() {
  const { state, retry } = useProjectDays()
  const [selectedId, setSelectedId] = useState('')

  if (state.status !== 'ready') {
    return state.status === 'loading' ? (
      <p className="project-days-message" role="status">در حال دریافت گزارش‌های روزانه…</p>
    ) : (
      <div className="project-days-message">
        <p role="alert">دریافت گزارش‌های روزانه انجام نشد.</p>
        <button type="button" onClick={retry}>تلاش دوباره</button>
      </div>
    )
  }

  const { days } = state
  const selected = days.find(({ projectDay }) => projectDay.id === selectedId) ?? days[0]
  if (!selected) {
    return <p className="project-days-message" role="status">هنوز گزارش روزانه‌ای برای این پروژه ثبت نشده است.</p>
  }

  return (
    <div className="project-days-layout">
      <nav className="project-days-list" aria-labelledby="project-days-list-title">
        <h2 id="project-days-list-title">روزهای ثبت‌شده</h2>
        <ul>
          {days.map(({ projectDay }) => (
            <li key={projectDay.id}>
              <button
                type="button"
                aria-pressed={selected.projectDay.id === projectDay.id}
                aria-controls="project-day-details"
                onClick={() => setSelectedId(projectDay.id)}
              >
                <Icon name="calendar" />
                <time dateTime={projectDay.date}>{formatReportDate(projectDay.date)}</time>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <section id="project-day-details" aria-labelledby="project-day-title">
        <h2 id="project-day-title" aria-live="polite">
          <time dateTime={selected.projectDay.date}>{formatReportDate(selected.projectDay.date)}</time>
        </h2>
        <ProjectDayDetails day={selected} />
      </section>
    </div>
  )
}
