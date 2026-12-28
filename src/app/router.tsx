import { useEffect, useState, useSyncExternalStore } from 'react'
import { Navigate, Route, Routes, useLocation, useMatch } from 'react-router-dom'
import { useActivitiesDraft } from '@/features/activities'
import { useEquipmentDraft } from '@/features/equipment'
import { useMachinesDraft } from '@/features/machines'
import { getOfficerSession, subscribeToOfficerSession } from '@/shared/api/officerSession'
import { defaultWeather, loadLastProjectDay } from '@/shared/project-day'
import type { ProjectIntroductionDraft } from '@/features/project-introduction'
import { ActivitiesPage } from '@/pages/ActivitiesPage'
import { CreateMaterialPage } from '@/pages/CreateMaterialPage'
import { CreateProjectMaterialPage } from '@/pages/CreateProjectMaterialPage'
import { CreateTaskItemPage } from '@/pages/CreateTaskItemPage'
import { CreateWorkerPage } from '@/pages/CreateWorkerPage'
import { EquipmentPage } from '@/pages/EquipmentPage'
import { LoginPage } from '@/pages/LoginPage'
import { MachinesPage } from '@/pages/MachinesPage'
import { MaterialsPage } from '@/pages/MaterialsPage'
import { ProjectDaysPage } from '@/pages/ProjectDaysPage'
import { ProjectIntroductionPage } from '@/pages/ProjectIntroductionPage'
import { ProjectReviewPage } from '@/pages/ProjectReviewPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { WorkersPage } from '@/pages/WorkersPage'
import { DesignPage } from '../../design/hello-design/DesignPage'

export function AppRouter() {
  const session = useSyncExternalStore(subscribeToOfficerSession, getOfficerSession)
  const location = useLocation()
  const returnPath: unknown = location.state?.returnPath
  const canReturn = typeof returnPath === 'string' && /^\/(?![\\/])/.test(returnPath)

  return (
    <Routes>
      <Route path="/design" element={<DesignPage />} />
      <Route
        path="/login"
        element={session
          ? <Navigate to={canReturn ? returnPath : '/'} state={location.state?.returnState} replace />
          : <LoginPage />}
      />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/*"
        element={session ? <ReportRoutes /> : (
          <Navigate
            to="/login"
            state={{
              returnPath: `${location.pathname}${location.search}${location.hash}`,
              returnState: location.state,
            }}
            replace
          />
        )}
      />
    </Routes>
  )
}

function ReportRoutes() {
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

  useEffect(() => {
    // A failed preload is retried when the form is submitted.
    void loadLastProjectDay().catch(() => {})
  }, [])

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
      <Route path="/materials/new" element={<CreateMaterialPage />} />
      <Route path="/project-materials/new" element={<CreateProjectMaterialPage />} />
      <Route path="/project-review" element={<ProjectReviewPage />} />
      <Route path="/project-days" element={<ProjectDaysPage />} />
    </Routes>
  )
}
