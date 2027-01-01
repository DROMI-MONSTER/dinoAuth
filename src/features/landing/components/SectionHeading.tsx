import type { ReactNode } from 'react'

interface SectionHeadingProps {
  index: string
  eyebrow: string
  title: ReactNode
  description: ReactNode
  id: string
}

export function SectionHeading({ index, eyebrow, title, description, id }: SectionHeadingProps) {
  return (
    <header className="section-head" data-reveal>
      <p className="section-head__eyebrow">
        <span>{index}</span>
        <i aria-hidden="true" />
        {eyebrow}
      </p>
      <div className="section-head__row">
        <h2 className="section-head__title" id={id}>
          {title}
        </h2>
        <p className="section-head__copy">{description}</p>
      </div>
    </header>
  )
}
