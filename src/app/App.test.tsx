import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'bun:test'
import { App } from './App'

test('the home route presents the five-section DinoAuth landing page', () => {
  const html = renderToStaticMarkup(<App />)

  expect(html).toContain('Let users in.')
  expect(html).toContain('Get back to building.')
  expect(html).toContain('data-theme="light"')
  expect(html).toContain('Log in')
  expect(html.match(/<section\b/g)?.length).toBe(5)
  expect(html).toContain('The details are serious. The setup stays simple.')
  expect(html).toContain('Your app stays focused on its own experience.')
  expect(html).toContain('Reviews from real teams, when they’re ready.')
  expect(html).toContain('Make sign-in the easy part.')
  expect(html).toContain('Open OIDC discovery')
  expect(html).toContain('v1.0 is live')
  expect(html.indexOf('v1.0 is live')).toBeLessThan(html.indexOf('id="hero-title"'))
  expect(html).not.toContain('Interactive sign-in preview')
  expect(html).not.toContain('Try the demo')
  expect(html).not.toContain('demo account')
  expect(html).toContain('/.well-known/openid-configuration')
  expect(html).toContain('No public reviews yet.')
  expect(html).toContain('No ratings published')
  expect(html).toContain('Social links coming soon')
  expect(html).toContain('Contact details coming soon')
})
