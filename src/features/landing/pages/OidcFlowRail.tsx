import { useRef, type KeyboardEvent } from 'react'
import type { DemoStage } from './oidcDemoData'

interface OidcFlowRailProps {
  idBase: string
  stages: DemoStage[]
  activeIndex: number
  onSelect: (index: number) => void
}

export function OidcFlowRail({ idBase, stages, activeIndex, onSelect }: OidcFlowRailProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null
    if (event.key === 'ArrowRight') next = (index + 1) % stages.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + stages.length) % stages.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = stages.length - 1

    if (next === null) return
    event.preventDefault()
    onSelect(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="flow-rail">
      <div className="flow-rail__track" role="tablist" aria-label="Authorization flow stages">
        {stages.map((stage, index) => {
          const selected = index === activeIndex
          return (
            <button
              key={stage.id}
              ref={(element) => {
                tabRefs.current[index] = element
              }}
              type="button"
              role="tab"
              id={`${idBase}-tab-${stage.id}`}
              aria-selected={selected}
              aria-controls={`${idBase}-panel`}
              tabIndex={selected ? 0 : -1}
              className="flow-tab"
              onClick={() => onSelect(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="flow-tab__num">{stage.index}</span>
              <span className="flow-tab__label">{stage.railLabel}</span>
            </button>
          )
        })}
      </div>
      <div className="flow-rail__progress" aria-hidden="true">
        <span className="flow-rail__bar-fill" />
      </div>
    </div>
  )
}
