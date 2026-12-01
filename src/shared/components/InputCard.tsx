import type { ComponentPropsWithoutRef, ReactNode } from 'react'

interface InputCardProps extends ComponentPropsWithoutRef<'input'> {
  label: string
  decoration?: ReactNode
}

export function InputCard({ label, decoration, required, ...inputProps }: InputCardProps) {
  return (
    <label className="input-card">
      <span>
        {label}{required && <> <span className="required" aria-hidden="true">*</span></>}
        <input {...inputProps} required={required} />
      </span>
      {decoration}
    </label>
  )
}
