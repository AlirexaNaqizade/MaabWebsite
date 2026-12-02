import { useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import { workerGroupLabels, workersByGroup } from '../constants'
import type { WorkerGroup } from '../constants'

const rowsPerPage = 6

export function WorkersList() {
  const [group, setGroup] = useState<WorkerGroup>('direct')
  const [page, setPage] = useState(0)
  const workers = workersByGroup[group]
  const pageCount = Math.ceil(workers.length / rowsPerPage)
  const firstRow = page * rowsPerPage

  function changeGroup(value: string) {
    if (value === 'direct' || value === 'contractor') {
      setGroup(value)
      setPage(0)
    }
  }

  return (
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
            {workers.slice(firstRow, firstRow + rowsPerPage).map(({ name, shift }) => (
              <tr key={name}>
                <th scope="row">
                  <span className="worker-name"><Icon name="person" />{name}</span>
                </th>
                <td>
                  <span className={shift ? 'worker-status' : 'worker-status worker-status--absent'}>
                    {shift ? 'حاضر' : 'غایب'}
                  </span>
                </td>
                <td dir="ltr">{shift?.arrival ?? '–'}</td>
                <td dir="ltr">{shift?.departure ?? '–'}</td>
                <td dir="ltr">{shift?.total ?? '0:00'}</td>
              </tr>
            ))}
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
}
