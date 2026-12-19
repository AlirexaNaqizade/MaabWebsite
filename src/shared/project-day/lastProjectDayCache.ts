import { getOfficerSession } from '@/shared/api/officerSession'
import { createProjectDay, getLastProjectDay, updateDayWeather } from './projectDayApi'
import type { WeatherData } from './model/WeatherData'

const projectDateFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tehran' })
interface ProjectDayCache {
  day?: ReturnType<typeof getLastProjectDay>
}

const caches = new WeakMap<NonNullable<ReturnType<typeof getOfficerSession>>, ProjectDayCache>()

function getCache() {
  const session = getOfficerSession()
  if (!session) throw new Error('Officer sign-in required')

  const cached = caches.get(session)
  if (cached) return cached

  const cache: ProjectDayCache = {}
  caches.set(session, cache)
  return cache
}

function loadCachedDay(cache: ProjectDayCache) {
  cache.day ??= getLastProjectDay().catch((error: unknown) => {
    cache.day = undefined
    throw error
  })
  return cache.day
}

export async function loadLastProjectDay() {
  return loadCachedDay(getCache())
}

export async function saveTodayProjectDay(data: WeatherData) {
  const cache = getCache()
  const cachedDay = await loadCachedDay(cache)
  if (cache !== getCache()) throw new Error('Officer session changed')
  // The backend writes the project's local wall-clock date into ProjectDay.Date.
  if (cachedDay?.date.slice(0, 10) === projectDateFormatter.format(new Date())) {
    const { weather, temperature, windSpeed } = data
    const cachedWeather = cachedDay.weathersData
    if (cachedWeather?.weather !== weather
      || cachedWeather.temperature !== temperature
      || cachedWeather.windSpeed !== windSpeed) {
      const weathersData = { weather, temperature, windSpeed }
      await updateDayWeather(cachedDay.id, weathersData)
      const updatedDay = { ...cachedDay, weathersData }
      cache.day = Promise.resolve(updatedDay)
      return updatedDay
    }

    return cachedDay
  }

  const createdDay = await createProjectDay(data)
  cache.day = Promise.resolve(createdDay)
  return createdDay
}
