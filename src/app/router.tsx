import { Navigate, Route, Routes } from 'react-router-dom'
import { ActivitiesPage } from '@/pages/ActivitiesPage'
import { ProjectIntroductionPage } from '@/pages/ProjectIntroductionPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ProjectIntroductionPage />} />
      <Route path="/activities" element={<ActivitiesPage />} />
      <Route path="/project-review" element={<Navigate to="/activities" replace />} />
    </Routes>
  )
}
