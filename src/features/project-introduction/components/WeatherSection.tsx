import { useId } from 'react'
import { Icon } from '@/shared/components/Icon'
import { InputCard } from '@/shared/components/InputCard'
import type { ProjectIntroductionDraft, ProjectIntroductionFormData } from '../types'
import { WeatherSelector } from './WeatherSelector'

export function WeatherSection({ draft }: { draft: ProjectIntroductionDraft }) {
  const headingId = useId()

  return (
    <section className="weather-card" aria-labelledby={headingId}>
      <h2 id={headingId}><Icon name="cloudy" /> شرایط آب و هوا</h2>
      <div className="weather-columns">
        <WeatherSelector weather={draft.weather} />
        <fieldset>
          <legend>اطلاعات هوا</legend>
          <InputCard
            label="دمای هوا"
            type="number"
            step="any"
            name={'temperature' satisfies keyof ProjectIntroductionFormData}
            placeholder="مثال: ۲۵"
            defaultValue={draft.temperature}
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
            defaultValue={draft.windSpeed}
            required
            decoration={<span dir="ltr">km/h</span>}
          />
        </fieldset>
      </div>
    </section>
  )
}
