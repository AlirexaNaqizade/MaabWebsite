import { useState } from 'react'
import { Route, Routes, useLocation, useMatch } from 'react-router-dom'
import { useActivitiesDraft } from '@/features/activities'
import { useEquipmentDraft } from '@/features/equipment'
import { useMachinesDraft } from '@/features/machines'
import { defaultWeather } from '@/shared/project-day'
import type { ProjectIntroductionDraft } from '@/features/project-introduction'
import { ActivitiesPage } from '@/pages/ActivitiesPage'
import { CreateTaskItemPage } from '@/pages/CreateTaskItemPage'
import { CreateWorkerPage } from '@/pages/CreateWorkerPage'
import { EquipmentPage } from '@/pages/EquipmentPage'
import { MachinesPage } from '@/pages/MachinesPage'
import { MaterialsPage } from '@/pages/MaterialsPage'
import { ProjectDaysPage } from '@/pages/ProjectDaysPage'
import { ProjectIntroductionPage } from '@/pages/ProjectIntroductionPage'
import { ProjectReviewPage } from '@/pages/ProjectReviewPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { WorkersPage } from '@/pages/WorkersPage'

export function AppRoutes() {
  const [introductionDraft, setIntroductionDraft] = useState<ProjectIntroductionDraft>({
    location: '',
    weather: defaultWeather,
    temperature: '',
    windSpeed: '',
  })
  const activitiesDraft = useActivitiesDraft()
  const { state } = useLocation()
  const isMachinesPage = useMatch('/machines') !== null
  const isEquipmentPage = useMatch('/equipment') !== null
  const projectDayId: unknown = state?.projectDayId
  const dayId = typeof projectDayId === 'string' && projectDayId ? projectDayId : undefined
  const machinesDraft = useMachinesDraft(isMachinesPage ? dayId : undefined)
  const equipmentDraft = useEquipmentDraft(isEquipmentPage ? dayId : undefined)

  return (
    <Routes>
      <Route
        path="/"
        element={<ProjectIntroductionPage draft={introductionDraft} onDraftChange={setIntroductionDraft} />}
      />
      <Route path="/activities" element={<ActivitiesPage draft={activitiesDraft} />} />
      <Route path="/tasks/new" element={<CreateTaskItemPage />} />
      <Route path="/workers" element={<WorkersPage />} />
      <Route path="/workers/new" element={<CreateWorkerPage />} />
      <Route path="/machines" element={<MachinesPage draft={machinesDraft} />} />
      <Route path="/equipment" element={<EquipmentPage draft={equipmentDraft} />} />
      <Route path="/materials" element={<MaterialsPage />} />
      <Route path="/project-review" element={<ProjectReviewPage />} />
      <Route path="/project-days" element={<ProjectDaysPage />} />
      <Route path="/register" element={<RegisterPage />} />
    </Routes>
  )
}
