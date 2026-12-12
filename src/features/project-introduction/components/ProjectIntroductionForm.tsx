import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { ChangeEvent, SubmitEvent } from 'react'
import { Icon } from '@/shared/components/Icon'
import { InputCard } from '@/shared/components/InputCard'
import { defaultWeather, loadLastProjectDay, saveTodayProjectDay, weatherOptions } from '@/shared/project-day'
import type { WeatherData } from '@/shared/project-day'
import type { ProjectIntroductionDraft, ProjectIntroductionFormData, ProjectIntroductionReportState } from '../types'
import { ProjectInfoCard } from './ProjectInfoCard'
import { WeatherSection } from './WeatherSection'

interface ProjectIntroductionFormProps {
  draft: ProjectIntroductionDraft
  onDraftChange: (draft: ProjectIntroductionDraft) => void
  isSaving: boolean
  onSavingChange: (isSaving: boolean) => void
  onNext: (data: ProjectIntroductionReportState) => void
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

export function ProjectIntroductionForm({
  draft, onDraftChange, isSaving, onSavingChange, onNext,
}: ProjectIntroductionFormProps) {
  const submitting = useRef(false)
  const weatherEdited = useRef(false)
  const [submitError, setSubmitError] = useState('')

  const prefillWeather = useEffectEvent(
    (weatherData: WeatherData) => {
      if (weatherEdited.current || draft.weather !== defaultWeather || draft.temperature || draft.windSpeed) return

      onDraftChange({
        ...draft,
        weather: weatherData.weather,
        temperature: String(weatherData.temperature),
        windSpeed: String(weatherData.windSpeed),
      })
    },
  )

  useEffect(() => {
    let active = true
    // Submission can retry a failed lookup.
    void loadLastProjectDay().then((day) => {
      if (active && day?.weathersData) prefillWeather(day.weathersData)
    }, () => {})

    return () => { active = false }
  }, [])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { form, name } = event.currentTarget
    if (name !== 'location') weatherEdited.current = true
    if (form) onDraftChange(readDraft(form))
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
    onSavingChange(true)
    setSubmitError('')
    onDraftChange(submittedDraft)
    try {
      const { id, date } = await saveTodayProjectDay(data)
      onNext({ ...data, projectDayId: id, projectDayDate: date.slice(0, 10) })
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'ذخیره گزارش روزانه انجام نشد.')
    } finally {
      submitting.current = false
      onSavingChange(false)
    }
  }

  return (
    <form className="project-form" onSubmit={handleSubmit}>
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
        defaultValue={draft.location || 'تهران'}
        onChange={handleChange}
        required
        decoration={<Icon name="location" />}
      />
      <WeatherSection draft={draft} onChange={handleChange} />
      {submitError && <p role="alert">{submitError}</p>}
      <button className="next-button" type="submit" disabled={isSaving}>
        {isSaving ? 'در حال ذخیره…' : 'مرحله بعد'}
      </button>
    </form>
  )
}
