import { useRef } from 'react'

interface ActivityProgressProps {
  progress: number | undefined
  onProgressChange: (progress: number) => void
}

export function ActivityProgress({ progress, onProgressChange }: ActivityProgressProps) {
  const ringRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointerId: number; angle: number; progress: number } | null>(null)

  function pointerAngle(clientX: number, clientY: number) {
    const bounds = ringRef.current?.getBoundingClientRect()
    if (!bounds) return 0

    const x = clientX - (bounds.left + bounds.width / 2)
    const y = clientY - (bounds.top + bounds.height / 2)
    return Math.atan2(x, -y) * 180 / Math.PI
  }

  return (
    <div
      ref={ringRef}
      className="activity-progress"
      style={{ backgroundImage: `conic-gradient(#087c58 ${progress ?? 0}%, #e1f3eb 0)` }}
    >
      <div className="activity-progress-center">
        <span className="activity-progress-value" dir="ltr">
          {progress === undefined ? '—' : `${progress}%`}
        </span>
        <span>{progress === undefined ? 'یک فعالیت انتخاب کنید' : 'پیشرفت فعالیت'}</span>
      </div>
      {progress !== undefined && (
        <div className="activity-progress-orbit" style={{ transform: `rotate(${progress * 3.6}deg)` }}>
          <div
            className="activity-progress-handle"
            role="slider"
            tabIndex={0}
            aria-label="درصد پیشرفت فعالیت"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-valuetext={`${progress.toLocaleString('fa-IR')} درصد`}
            onPointerDown={(event) => {
              if (event.button !== 0 || drag.current) return

              event.currentTarget.focus()
              event.currentTarget.setPointerCapture(event.pointerId)
              drag.current = {
                pointerId: event.pointerId,
                angle: pointerAngle(event.clientX, event.clientY),
                progress,
              }
            }}
            onPointerMove={(event) => {
              const activeDrag = drag.current
              if (!activeDrag || activeDrag.pointerId !== event.pointerId) return

              const angle = pointerAngle(event.clientX, event.clientY)
              // Keep the angular change continuous across the wrap point.
              const difference = (angle - activeDrag.angle + 540) % 360 - 180
              activeDrag.angle = angle
              activeDrag.progress = Math.max(0, Math.min(100, activeDrag.progress + difference / 3.6))
              onProgressChange(Math.round(activeDrag.progress))
            }}
            onLostPointerCapture={(event) => {
              if (drag.current?.pointerId === event.pointerId) drag.current = null
            }}
            onKeyDown={(event) => {
              const offsets: Record<string, number | undefined> = {
                ArrowUp: 1,
                ArrowRight: 1,
                ArrowDown: -1,
                ArrowLeft: -1,
                PageUp: 10,
                PageDown: -10,
                Home: -100,
                End: 100,
              }
              const offset = offsets[event.key]
              if (offset === undefined) return

              event.preventDefault()
              onProgressChange(Math.max(0, Math.min(100, progress + offset)))
            }}
          />
        </div>
      )}
    </div>
  )
}
