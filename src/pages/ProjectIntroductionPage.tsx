import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ProjectIntroductionForm } from '@/features/project-introduction'
import type { ProjectIntroductionDraft, ProjectIntroductionReportState } from '@/features/project-introduction'
import { ReportStepIndicator } from '@/shared/components/ReportStepIndicator'

interface ProjectIntroductionPageProps {
  draft: ProjectIntroductionDraft
  onDraftChange: (draft: ProjectIntroductionDraft) => void
}

export function ProjectIntroductionPage({ draft, onDraftChange }: ProjectIntroductionPageProps) {
  const { state } = useLocation()
  const navigate = useNavigate()
  const [isSaving, setIsSaving] = useState(false)

  function handleNext(data: ProjectIntroductionReportState) {
    void navigate('/activities', { state: data })
  }

  return (
    <main className="project-page">
      <h1>معرفی پروژه</h1>
      <ReportStepIndicator currentStep="introduction" reportState={state} isSaving={isSaving} />
      <ProjectIntroductionForm
        draft={draft}
        onDraftChange={onDraftChange}
        isSaving={isSaving}
        onSavingChange={setIsSaving}
        onNext={handleNext}
      />
    </main>
  )
}
