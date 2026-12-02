import { useNavigate } from 'react-router-dom'
import { ProjectIntroductionForm } from '@/features/project-introduction'
import type { ProjectIntroductionDraft, ProjectIntroductionFormData } from '@/features/project-introduction'

interface ProjectIntroductionPageProps {
  draft: ProjectIntroductionDraft
  onDraftChange: (draft: ProjectIntroductionDraft) => void
}

export function ProjectIntroductionPage({ draft, onDraftChange }: ProjectIntroductionPageProps) {
  const navigate = useNavigate()

  function handleNext(data: ProjectIntroductionFormData & { projectDayId: string }) {
    void navigate('/activities', { state: data })
  }

  return (
    <main className="project-page">
      <h1>معرفی پروژه</h1>
      <ProjectIntroductionForm draft={draft} onDraftChange={onDraftChange} onNext={handleNext} />
    </main>
  )
}
