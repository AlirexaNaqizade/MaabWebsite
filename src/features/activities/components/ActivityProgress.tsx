import { useState } from 'react'

interface ActivityProgressProps {
  progress: number | undefined
  onProgressChange: (progress: number) => void
}

export function ActivityProgress({ progress, onProgressChange }: ActivityProgressProps) {
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <div
      className="activity-progress"
      style={{ backgroundImage: `conic-gradient(#087c58 ${progress ?? 0}%, #e1f3eb 0)` }}
    >
      <label className="activity-progress-center">
        <span className="activity-progress-value" dir="ltr">
          <input
            type="number"
            min={0}
            max={100}
            aria-label="درصد پیشرفت فعالیت"
            disabled={progress === undefined}
            value={draft ?? progress ?? ''}
            placeholder="—"
            onChange={({ currentTarget }) => {
              setDraft(currentTarget.value)
              if (currentTarget.value !== '' && currentTarget.validity.valid) {
                onProgressChange(currentTarget.valueAsNumber)
              }
            }}
            onBlur={() => setDraft(null)}
          />
          <span aria-hidden="true">%</span>
        </span>
        <span>{progress === undefined ? 'یک فعالیت انتخاب کنید' : 'پیشرفت فعالیت'}</span>
      </label>
    </div>
  )
}
