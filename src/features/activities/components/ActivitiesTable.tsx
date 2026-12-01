import { activityStatusLabels, exampleActivities } from '../constants'

export function ActivitiesTable() {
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
          {exampleActivities.map(({ code, description, status }) => (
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
                <span className={`activity-status activity-status--${status}`}>
                  {activityStatusLabels[status]}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
