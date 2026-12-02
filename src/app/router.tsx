import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useActivitiesDraft } from '@/features/activities'
import { defaultWeather } from '@/features/project-introduction'
import type { ProjectIntroductionDraft } from '@/features/project-introduction'
import { ActivitiesPage } from '@/pages/ActivitiesPage'
import { ProjectIntroductionPage } from '@/pages/ProjectIntroductionPage'
import { ProjectReviewPage } from '@/pages/ProjectReviewPage'
import { WorkersPage } from '@/pages/WorkersPage'

export function AppRoutes() {
  const [introductionDraft, setIntroductionDraft] = useState<ProjectIntroductionDraft>({
    location: '',
    weather: defaultWeather,
    temperature: '',
    windSpeed: '',
  })
  const activitiesDraft = useActivitiesDraft()

  return (
    <Routes>
      <Route
        path="/"
        element={<ProjectIntroductionPage draft={introductionDraft} onDraftChange={setIntroductionDraft} />}
      />
      <Route path="/activities" element={<ActivitiesPage draft={activitiesDraft} />} />
      <Route path="/workers" element={<WorkersPage />} />
      <Route path="/project-review" element={<ProjectReviewPage />} />
    </Routes>
  )
}
