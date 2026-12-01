import { useNavigate } from 'react-router-dom'
import { ProjectIntroductionForm, type ProjectIntroductionFormData } from '@/features/project-introduction'

export function ProjectIntroductionPage() {
  const navigate = useNavigate()

  function handleNext(data: ProjectIntroductionFormData) {
    void navigate('/activities', { state: data })
  }

  return (
    <main className="project-page">
      <h1>معرفی پروژه</h1>
      <ProjectIntroductionForm onNext={handleNext} />
    </main>
  )
}
