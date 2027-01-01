import { useEffect, useRef, type ReactNode } from 'react'
import { LockKeyhole } from 'lucide-react'
import type { ConnectorSignal, DemoStage, FrameSide } from './oidcDemoData'
import { ClientScreen, IdpScreen, type FlowScreenActions } from './OidcFlowScreens'

interface BrowserFrameProps {
  side: FrameSide
  label: string
  url: string
  tag: string
  interactive: boolean
  mobileVisible: boolean
  children: ReactNode
}

function BrowserFrame({
  side,
  label,
  url,
  tag,
  interactive,
  mobileVisible,
  children,
}: BrowserFrameProps) {
  const frameRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (frameRef.current) frameRef.current.inert = !interactive
  }, [interactive])

  return (
    <article
      ref={frameRef}
      className={`flow-frame flow-frame--${side}`}
      data-active={interactive}
      data-mobile={mobileVisible}
      aria-label={label}
      aria-hidden={interactive ? undefined : true}
    >
      <div className="flow-frame__chrome" aria-hidden="true">
        <span className="flow-frame__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="flow-frame__url">
          <LockKeyhole size={10} strokeWidth={2} />
          <span>{url}</span>
        </span>
        <span className="flow-frame__tag">{tag}</span>
      </div>
      <div className="flow-frame__body">{children}</div>
    </article>
  )
}

function FlowConnector({ signal }: { signal: ConnectorSignal }) {
  return (
    <div className="flow-connector" data-signal={signal} aria-hidden="true">
      <span className="flow-connector__label flow-connector__label--browser">redirect</span>
      <svg className="flow-connector__svg" viewBox="0 0 88 64" focusable="false">
        <g className="flow-connector__lane flow-connector__lane--browser">
          <line x1="5" y1="22" x2="83" y2="22" />
          <path d="M 6 22 l 5 -4 M 6 22 l 5 4 M 82 22 l -5 -4 M 82 22 l -5 4" />
        </g>
        <g className="flow-connector__lane flow-connector__lane--backchannel">
          <line x1="5" y1="42" x2="83" y2="42" />
          <path d="M 6 42 l 5 -4 M 6 42 l 5 4 M 82 42 l -5 -4 M 82 42 l -5 4" />
        </g>

        <g className="flow-pulse flow-pulse--request flow-pulse--req-browser">
          <circle className="flow-pulse__halo" cx="0" cy="22" r="8" />
          <circle className="flow-pulse__core" cx="0" cy="22" r="3.2" />
        </g>
        <g className="flow-pulse flow-pulse--response flow-pulse--res-browser">
          <circle className="flow-pulse__halo" cx="0" cy="22" r="8" />
          <circle className="flow-pulse__core" cx="0" cy="22" r="3.2" />
        </g>
        <g className="flow-pulse flow-pulse--request flow-pulse--req-backchannel">
          <circle className="flow-pulse__halo" cx="0" cy="42" r="8" />
          <circle className="flow-pulse__core" cx="0" cy="42" r="3.2" />
        </g>
        <g className="flow-pulse flow-pulse--response flow-pulse--res-backchannel">
          <circle className="flow-pulse__halo" cx="0" cy="42" r="8" />
          <circle className="flow-pulse__core" cx="0" cy="42" r="3.2" />
        </g>
      </svg>
      <span className="flow-connector__label flow-connector__label--backchannel">
        back-channel
      </span>
    </div>
  )
}

export function OidcFlowScene({
  stage,
  actions,
}: {
  stage: DemoStage
  actions: FlowScreenActions
}) {
  const clientActive = stage.active === 'client' || stage.active === 'both'
  const idpActive = stage.active === 'idp' || stage.active === 'both'

  return (
    <div className="flow-stage">
      <div className="flow-stage__grid">
        <BrowserFrame
          side="client"
          label="Acme client application"
          url={stage.clientUrl}
          tag="Acme"
          interactive={clientActive}
          mobileVisible={stage.primary === 'client'}
        >
          <ClientScreen stage={stage} actions={actions} />
        </BrowserFrame>

        <FlowConnector signal={stage.signal} />

        <BrowserFrame
          side="idp"
          label="DinoAuth identity provider"
          url={stage.idpUrl}
          tag={stage.idpTag}
          interactive={idpActive}
          mobileVisible={stage.primary === 'idp'}
        >
          <IdpScreen stage={stage} actions={actions} />
        </BrowserFrame>
      </div>
    </div>
  )
}
