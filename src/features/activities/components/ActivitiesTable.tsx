import { useState } from 'react'
import { activityStatusLabels, exampleActivities } from '../constants'

type ActivityStatus = keyof typeof activityStatusLabels

const nextActivityStatus: Record<ActivityStatus, ActivityStatus> = {
  planned: 'active',
  active: 'stopped',
  stopped: 'planned',
}

export function ActivitiesTable() {
  const [activities, setActivities] = useState(exampleActivities)

  function advanceStatus(code: string) {
    setActivities((currentActivities) => currentActivities.map((activity) =>
      activity.code === code
        ? { ...activity, status: nextActivityStatus[activity.status] }
        : activity,
    ))
  }

  return (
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
          {activities.map(({ code, description, status }) => (
            <tr key={code}>
              <th scope="row">
                <input
                  className="activity-code"
                  type="text"
                  aria-label={`کد فنی فعالیت ${code}`}
                  defaultValue={code}
                  dir="auto"
                  size={7}
                />
              </th>
              <td>
                <textarea
                  className="activity-description"
                  aria-label={`شرح فعالیت ${code}`}
                  defaultValue={description}
                  rows={2}
                  cols={1}
                />
              </td>
              <td>
                <button
                  type="button"
                  className={`activity-status activity-status--${status}`}
                  aria-label={`تغییر وضعیت فعالیت ${code}، ${activityStatusLabels[status]}`}
                  onClick={() => advanceStatus(code)}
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
          ))}
        </tbody>
      </table>
    </div>
  )
}
