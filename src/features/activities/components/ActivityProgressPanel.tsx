import { ActivityProgress } from './ActivityProgress'

interface ActivityProgressPanelProps {
  rows: readonly { description: string; progress?: number }[]
  firstRow: number
  selectedRow: number | null
  onSelectionChange: (row: number | null) => void
  progressByRow: Readonly<Record<number, number>>
  onProgressChange: (row: number, progress: number) => void
}

export function ActivityProgressPanel({
  rows, firstRow, selectedRow, onSelectionChange, progressByRow, onProgressChange,
}: ActivityProgressPanelProps) {
  const visibleSelection = selectedRow !== null && selectedRow >= firstRow && selectedRow < firstRow + rows.length
    ? selectedRow
    : null

  return (
    <section className="activities-card activities-progress-card" aria-labelledby="activities-progress-title">
      <h2 id="activities-progress-title">پایش پیشرفت عملیات</h2>
      <div className="activities-progress-panel">
        <section aria-labelledby="activity-progress-heading">
          <h3 id="activity-progress-heading">درصد پیشرفت فعالیت</h3>
          <ActivityProgress
            key={visibleSelection}
            progress={visibleSelection === null
              ? undefined
              : progressByRow[visibleSelection] ?? rows[visibleSelection - firstRow]?.progress ?? 0}
            onProgressChange={(progress) => {
              if (visibleSelection !== null) {
                onProgressChange(visibleSelection, progress)
              }
            }}
          />
        </section>
        <section aria-labelledby="activity-checklist-heading">
          <h3 id="activity-checklist-heading">بسته‌های کاری</h3>
          <ul className="activities-checklist" aria-labelledby="activity-checklist-heading">
            {rows.map(({ description }, offset) => {
              const row = firstRow + offset

              return (
                <li key={row}>
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedRow === row}
                      onChange={({ target: { checked } }) => onSelectionChange(checked ? row : null)}
                    />
                    <span dir="auto">{description.trim() || `ردیف ${(row + 1).toLocaleString('fa-IR')}`}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </section>
  )
}
