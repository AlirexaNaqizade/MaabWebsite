import type { FormEvent, SubmitEvent } from 'react'
import { Icon } from '@/shared/components/Icon'
import { InputCard } from '@/shared/components/InputCard'
import { weatherOptions } from '../constants'
import type { ProjectIntroductionDraft, ProjectIntroductionFormData } from '../types'
import { ProjectInfoCard } from './ProjectInfoCard'
import { WeatherSection } from './WeatherSection'

interface ProjectIntroductionFormProps {
  draft: ProjectIntroductionDraft
  onDraftChange: (draft: ProjectIntroductionDraft) => void
  onNext: (data: ProjectIntroductionFormData) => void
}

function readDraft(form: HTMLFormElement): ProjectIntroductionDraft {
  const data = new FormData(form)
  return {
    location: String(data.get('location') ?? ''),
    weather: String(data.get('weather') ?? ''),
    temperature: String(data.get('temperature') ?? ''),
    windSpeed: String(data.get('windSpeed') ?? ''),
  }
}

export function ProjectIntroductionForm({ draft, onDraftChange, onNext }: ProjectIntroductionFormProps) {
  function handleChange(event: FormEvent<HTMLFormElement>) {
    onDraftChange(readDraft(event.currentTarget))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const submittedDraft = readDraft(event.currentTarget)
    const { location, temperature, windSpeed } = submittedDraft
    const weather = weatherOptions.find(({ value }) => value === submittedDraft.weather)
    if (!weather) return

    onDraftChange(submittedDraft)
    onNext({
      location,
      weather: weather.value,
      temperature: Number(temperature),
      windSpeed: Number(windSpeed),
    })
  }

  return (
    <form className="project-form" onChange={handleChange} onSubmit={handleSubmit}>
      <ProjectInfoCard label="نام پروژه" icon={<span className="project-icon" aria-hidden="true" />}>
        پروژه ساخت مجتمع اداری آفتاب
      </ProjectInfoCard>
      <ProjectInfoCard label="زمان" icon={<Icon name="calendar" />}>
        ۰۹:۳۰ <span className="time-divider">|</span> ۱۴۰۳/۰۲/۲۴
      </ProjectInfoCard>
      <InputCard
        label="موقعیت پروژه"
        name={'location' satisfies keyof ProjectIntroductionFormData}
        placeholder="موقعیت پروژه را وارد کنید"
        defaultValue={draft.location}
        required
        decoration={<Icon name="location" />}
      />
      <WeatherSection draft={draft} />
      <button className="next-button" type="submit">مرحله بعد</button>
    </form>
  )
}
