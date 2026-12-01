import { useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import { InputCard } from '@/shared/components/InputCard'
import type { ProjectIntroductionFormData } from '../types'
import { ProjectInfoCard } from './ProjectInfoCard'
import { WeatherSection } from './WeatherSection'

export function ProjectIntroductionForm() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <form
      className="project-form"
      onChange={() => setSubmitted(false)}
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}
    >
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
      {submitted && <p className="form-status" role="status">اطلاعات آماده است.</p>}
    </form>
  )
}
