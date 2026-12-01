import { useId } from 'react'
import { Icon } from '@/shared/components/Icon'
import { InputCard } from '@/shared/components/InputCard'
import type { ProjectIntroductionFormData } from '../types'
import { WeatherSelector } from './WeatherSelector'

export function WeatherSection() {
  const headingId = useId()

  return (
    <section className="weather-card" aria-labelledby={headingId}>
      <h2 id={headingId}><Icon name="cloudy" /> شرایط آب و هوا</h2>
      <div className="weather-columns">
        <WeatherSelector />
        <fieldset>
          <legend>اطلاعات هوا</legend>
          <InputCard
            label="دمای هوا"
            type="number"
            step="any"
            name={'temperature' satisfies keyof ProjectIntroductionFormData}
            placeholder="مثال: ۲۵"
            required
            decoration={<span dir="ltr">°C</span>}
          />
          <InputCard
            label="سرعت باد"
            type="number"
            min="0"
            step="any"
            name={'windSpeed' satisfies keyof ProjectIntroductionFormData}
            placeholder="مثال: ۱۵"
            required
            decoration={<span dir="ltr">km/h</span>}
          />
        </fieldset>
      </div>
    </section>
  )
}
