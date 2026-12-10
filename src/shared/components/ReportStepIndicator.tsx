const reportSteps = [
  { id: 'introduction', label: 'اطلاعات پایه' },
  { id: 'activities', label: 'فعالیت‌ها' },
  { id: 'workers', label: 'نیروی انسانی' },
  { id: 'review', label: 'بازبینی پروژه' },
] as const

type ReportStep = typeof reportSteps[number]['id']

const stepNumber = new Intl.NumberFormat('fa-IR')

export function ReportStepIndicator({ currentStep }: { currentStep: ReportStep }) {
  const currentIndex = reportSteps.findIndex(({ id }) => id === currentStep)

  return (
    <div className="report-step-indicator">
      <p>مرحله {stepNumber.format(currentIndex + 1)} از {stepNumber.format(reportSteps.length)}</p>
      <ol aria-label="مراحل گزارش پروژه">
        {reportSteps.map(({ id, label }, index) => (
          <li key={id} aria-current={id === currentStep ? 'step' : undefined}>
            <span>{label}</span>
            <span className="report-step-number" aria-hidden="true">{stepNumber.format(index + 1)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
