import { Link } from 'react-router-dom'

const reportSteps = [
  { id: 'introduction', label: 'اطلاعات پایه', path: '/' },
  { id: 'activities', label: 'فعالیت‌ها', path: '/activities' },
  { id: 'workers', label: 'نیروی انسانی', path: '/workers' },
  { id: 'machines', label: 'ماشین‌آلات', path: '/machines' },
  { id: 'equipment', label: 'تجهیزات', path: '/equipment' },
  { id: 'materials', label: 'مصالح', path: '/materials' },
  { id: 'review', label: 'بازبینی پروژه', path: '/project-review' },
] as const

type ReportStep = typeof reportSteps[number]['id']

interface ReportStepIndicatorProps {
  currentStep: ReportStep
  reportState: unknown
  isSaving: boolean
}

const stepNumber = new Intl.NumberFormat('fa-IR')

export function ReportStepIndicator({ currentStep, reportState, isSaving }: ReportStepIndicatorProps) {
  const currentIndex = reportSteps.findIndex(({ id }) => id === currentStep)

  return (
    <nav className="report-step-indicator" aria-label="پیمایش مراحل گزارش پروژه" inert={isSaving}>
      <p>مرحله {stepNumber.format(currentIndex + 1)} از {stepNumber.format(reportSteps.length)}</p>
      <ol>
        {reportSteps.map(({ id, label, path }, index) => (
          <li key={id}>
            <Link to={path} state={reportState} aria-current={id === currentStep ? 'step' : undefined}>
              <span>{label}</span>
              <span className="report-step-number" aria-hidden="true">{stepNumber.format(index + 1)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
