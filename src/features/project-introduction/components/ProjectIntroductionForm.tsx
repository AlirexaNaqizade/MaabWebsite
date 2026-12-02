import { useRef, useState } from 'react'
import type { FormEvent, SubmitEvent } from 'react'
import { Icon } from '@/shared/components/Icon'
import { InputCard } from '@/shared/components/InputCard'
import { weatherOptions } from '../constants'
import { getOrCreateTodayProjectDay } from '../lastProjectDayCache'
import type { ProjectIntroductionDraft, ProjectIntroductionFormData } from '../types'
import { ProjectInfoCard } from './ProjectInfoCard'
import { WeatherSection } from './WeatherSection'

interface ProjectIntroductionFormProps {
  draft: ProjectIntroductionDraft
  onDraftChange: (draft: ProjectIntroductionDraft) => void
  onNext: (data: ProjectIntroductionFormData & { projectDayId: string }) => void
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
  const submitting = useRef(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function handleChange(event: FormEvent<HTMLFormElement>) {
    onDraftChange(readDraft(event.currentTarget))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const submittedDraft = readDraft(event.currentTarget)
    const { location, temperature, windSpeed } = submittedDraft
    const weather = weatherOptions.find(({ value }) => value === submittedDraft.weather)
    if (!weather) return

    const data = {
      location,
      weather: weather.value,
      temperature: Number(temperature),
      windSpeed: Number(windSpeed),
    }

    submitting.current = true
    setIsSubmitting(true)
    setSubmitError('')
    onDraftChange(submittedDraft)
    try {
      const projectDayId = await getOrCreateTodayProjectDay(data)
      onNext({ ...data, projectDayId })
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'ذخیره گزارش روزانه انجام نشد.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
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
      {submitError && <p role="alert">{submitError}</p>}
      <button className="next-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'در حال ذخیره…' : 'مرحله بعد'}
      </button>
    </form>
  )
}
