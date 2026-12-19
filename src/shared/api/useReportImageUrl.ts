import { useEffect, useState } from 'react'
import { reportFetch } from './reportFetch'

function getUploadPath(src: string) {
  const url = URL.parse(src, window.location.origin)
  if (url?.origin !== window.location.origin || !url.pathname.startsWith('/api/uploads/images/')) return

  return `/api/${url.pathname.slice('/api/'.length)}${url.search}` as const
}

export function useReportImageUrl(src: string) {
  const path = getUploadPath(src)
  const [loaded, setLoaded] = useState<{ path: string; url: string }>()

  useEffect(() => {
    if (!path) return

    const controller = new AbortController()
    let objectUrl: string | undefined

    async function load(imagePath: NonNullable<typeof path>) {
      const response = await reportFetch(imagePath, { signal: controller.signal, cache: 'no-store' })
      if (!response.ok) return

      const image = await response.blob()
      if (controller.signal.aborted) return

      objectUrl = URL.createObjectURL(image)
      setLoaded({ path: imagePath, url: objectUrl })
    }

    void load(path).catch(() => {})
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [path])

  return path ? (loaded?.path === path ? loaded.url : undefined) : src
}
