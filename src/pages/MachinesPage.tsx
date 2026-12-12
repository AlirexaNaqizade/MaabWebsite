import { useLocation } from 'react-router-dom'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'

export function MachinesPage() {
  const { state } = useLocation()

  return (
    <main className="project-page">
      <ReportStepIndicator currentStep="machines" reportState={state} isSaving={false} />
      <h1>ماشین‌آلات</h1>
    </main>
  )
}
