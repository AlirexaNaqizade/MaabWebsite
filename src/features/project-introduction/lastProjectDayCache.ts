import { createProjectDay, getLastProjectDay, updateDayWeather } from './projectDayApi'
import type { ProjectIntroductionFormData } from './types'

const projectDateFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tehran' })
let lastProjectDay: ReturnType<typeof getLastProjectDay> | undefined

export function loadLastProjectDay() {
  lastProjectDay ??= getLastProjectDay().catch((error: unknown) => {
    lastProjectDay = undefined
    throw error
  })
  return lastProjectDay
}

export async function saveTodayProjectDay(data: ProjectIntroductionFormData): Promise<string> {
  const cachedDay = await loadLastProjectDay()
  // The backend writes the project's local wall-clock date into ProjectDay.Date.
  if (cachedDay?.date.slice(0, 10) === projectDateFormatter.format(new Date())) {
    const { weather, temperature, windSpeed } = data
    const cachedWeather = cachedDay.weathersData
    if (cachedWeather?.weather !== weather
      || cachedWeather.temperature !== temperature
      || cachedWeather.windSpeed !== windSpeed) {
      const weathersData = { weather, temperature, windSpeed }
      await updateDayWeather(cachedDay.id, weathersData)
      lastProjectDay = Promise.resolve({ ...cachedDay, weathersData })
    }

    return cachedDay.id
  }

  const createdDay = await createProjectDay(data)
  lastProjectDay = Promise.resolve(createdDay)
  return createdDay.id
}
