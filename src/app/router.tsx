import { Route, Routes } from 'react-router-dom'
import { ActivitiesPage } from '@/pages/ActivitiesPage'
import { ProjectIntroductionPage } from '@/pages/ProjectIntroductionPage'
import { ProjectReviewPage } from '@/pages/ProjectReviewPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ProjectIntroductionPage />} />
      <Route path="/activities" element={<ActivitiesPage />} />
      <Route path="/project-review" element={<ProjectReviewPage />} />
    </Routes>
  )
}
