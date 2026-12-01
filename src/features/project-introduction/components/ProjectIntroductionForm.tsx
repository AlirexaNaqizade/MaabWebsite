import type { SubmitEvent } from 'react'
import { Icon } from '@/shared/components/Icon'
import { InputCard } from '@/shared/components/InputCard'
import { weatherOptions } from '../constants'
import type { ProjectIntroductionFormData } from '../types'
import { ProjectInfoCard } from './ProjectInfoCard'
import { WeatherSection } from './WeatherSection'

interface ProjectIntroductionFormProps {
  onNext: (data: ProjectIntroductionFormData) => void
}

export function ProjectIntroductionForm({ onNext }: ProjectIntroductionFormProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const location = formData.get('location')
    const selectedWeather = formData.get('weather')
    const weather = weatherOptions.find(({ value }) => value === selectedWeather)
    const temperature = formData.get('temperature')
    const windSpeed = formData.get('windSpeed')

    if (typeof location !== 'string' || !weather || typeof temperature !== 'string' || typeof windSpeed !== 'string') {
      return
    }

    onNext({
      location,
      weather: weather.value,
      temperature: Number(temperature),
      windSpeed: Number(windSpeed),
    })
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
        required
        decoration={<Icon name="location" />}
      />
      <WeatherSection />
      <button className="next-button" type="submit">مرحله بعد</button>
    </form>
  )
}
