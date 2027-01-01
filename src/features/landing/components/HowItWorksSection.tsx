import { OidcFlowDemo } from '../pages/OidcFlowDemo'
import { SectionHeading } from './SectionHeading'
import './HowItWorksSection.css'

const ARCHITECTURE_STEPS = [
  {
    actor: 'Client',
    title: 'Redirect to authorize',
    copy: 'The client builds a PKCE verifier and S256 challenge, then sends the browser to DinoAuth with its client ID and exact redirect URI.',
    chips: ['GET /oauth/authorize', 'PKCE S256'],
  },
  {
    actor: 'DinoAuth',
    title: 'Authenticate the user',
    copy: 'DinoAuth signs the user in, sets the HttpOnly IdP session and resumes the pending authorization request.',
    chips: ['POST /sign-in', 'resume 5 min'],
  },
  {
    actor: 'DinoAuth',
    title: 'Grant scopes',
    copy: 'First-time requests wait for consent. When every requested scope is already granted, this step is skipped.',
    chips: ['POST /oauth/consent', 'grant per client'],
  },
  {
    actor: 'Client',
    title: 'Exchange and verify',
    copy: 'The client posts the code and verifier over the back channel, then validates the RS256 tokens against JWKS.',
    chips: ['POST /oauth/token', 'RS256 · JWKS'],
  },
]

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="how-section landing-section landing-section--rule"
      aria-labelledby="how-title"
    >
      <div className="landing-container">
        <SectionHeading
          index="02"
          eyebrow="How it works"
          id="how-title"
          title={
            <>
              The authorization flow, <span className="text-accent">end to end</span>.
            </>
          }
          description="Four protocol moves connect your application to DinoAuth. Each one is implemented today — and the walkthrough below shows exactly what travels over the browser and the back channel."
        />

        <ol className="how-architecture" data-reveal aria-label="Authorization code flow steps">
          {ARCHITECTURE_STEPS.map((step, index) => (
            <li className="how-step" key={step.title}>
              <div className="how-step__top">
                <span className="how-step__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="how-step__line" aria-hidden="true" />
                <span className="how-step__actor">{step.actor}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
              <div className="how-step__meta">
                {step.chips.map((chip, chipIndex) => (
                  <span
                    className={chipIndex === 0 ? 'how-chip how-chip--endpoint' : 'how-chip'}
                    key={chip}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>

        <div className="how-demo">
          <div className="how-demo__intro" data-reveal>
            <div>
              <p className="how-demo__kicker">Interactive walkthrough</p>
              <h3>Step through the flow, or drive it yourself.</h3>
            </div>
            <p className="how-demo__copy">
              Auto-play walks all six stages once the demo enters view. Pause at any point, jump to
              a stage, or take over by interacting with the application frames.
            </p>
          </div>

          <OidcFlowDemo />
        </div>
      </div>
    </section>
  )
}
