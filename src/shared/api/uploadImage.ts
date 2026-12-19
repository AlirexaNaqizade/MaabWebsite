import { reportFetch } from './reportFetch'
export async function uploadImage(file: File): Promise<string> {
  const uploadError = 'بارگذاری تصویر انجام نشد. دوباره تلاش کنید.'
  const body = new FormData()
  body.append('file', file)

  const response = await reportFetch('/api/uploads/images', { method: 'POST', body }).catch(() => {
    throw new Error(uploadError)
  })

  if (!response.ok) throw new Error(uploadError)

  const result: unknown = await response.json().catch(() => null)
  if (!result || typeof result !== 'object' || !('url' in result)
    || typeof result.url !== 'string' || !result.url) {
    throw new Error(uploadError)
  }

  return result.url
}
