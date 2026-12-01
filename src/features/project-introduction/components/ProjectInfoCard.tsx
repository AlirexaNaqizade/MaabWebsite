import type { ReactNode } from 'react'

interface ProjectInfoCardProps {
  label: string
  children: ReactNode
  icon: ReactNode
}

export function ProjectInfoCard({ label, children, icon }: ProjectInfoCardProps) {
  return (
    <div className="project-card">
      <dl>
        <dt>{label}</dt>
        <dd>{children}</dd>
      </dl>
      {icon}
    </div>
  )
}
