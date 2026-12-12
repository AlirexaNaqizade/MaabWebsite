import { useLocation } from 'react-router-dom'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'

export function MachinesPage() {
  const { state } = useLocation()

  return (
    <main className="project-page">
      <h1>ماشین آلات</h1>
      <ReportStepIndicator currentStep="machines" reportState={state} isSaving={false} />
    </main>
  )
}
