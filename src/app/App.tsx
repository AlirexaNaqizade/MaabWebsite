import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { loadLastProjectDay } from '@/features/project-introduction'
import { AppRoutes } from './router'

export function App() {
  useEffect(() => {
    // A failed preload is retried when the form is submitted.
    void loadLastProjectDay().catch(() => {})
  }, [])

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
