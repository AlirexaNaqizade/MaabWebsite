import { Icon } from '@/shared/components/Icon'
import { weatherOptions } from '../constants'
import type { ProjectIntroductionFormData } from '../types'

export function WeatherSelector({ weather }: { weather: string }) {
  return (
    <fieldset>
      <legend>وضعیت هوا</legend>
      {weatherOptions.map(({ value, label }) => (
        <label className="weather-option" key={value}>
          <Icon name={value} />
          <span>{label}</span>
          <input
            type="radio"
            name={'weather' satisfies keyof ProjectIntroductionFormData}
            value={value}
            defaultChecked={value === weather}
          />
        </label>
      ))}
    </fieldset>
  )
}
