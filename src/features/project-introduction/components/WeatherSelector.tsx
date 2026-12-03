import type { ChangeEventHandler } from 'react'
import { Icon } from '@/shared/components/Icon'
import { weatherOptions } from '@/shared/project-day'
import type { ProjectIntroductionFormData } from '../types'

interface WeatherSelectorProps {
  weather: string
  onChange: ChangeEventHandler<HTMLInputElement>
}

export function WeatherSelector({ weather, onChange }: WeatherSelectorProps) {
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
            checked={value === weather}
            onChange={onChange}
          />
        </label>
      ))}
    </fieldset>
  )
}
