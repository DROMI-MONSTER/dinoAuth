import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'bun:test'
import { StaticRouter } from 'react-router-dom/server'
import { AuthPage } from './AuthPage'

test('sign-in renders an accessible email and password form', () => {
  const html = renderToStaticMarkup(
    <StaticRouter location="/sign-in">
      <AuthPage mode="sign-in" />
    </StaticRouter>,
  )

  expect(html).toContain('Welcome back.')
  expect(html).toContain('name="email"')
  expect(html).toContain('name="password"')
  expect(html).toContain('type="password"')
  expect(html).toContain('Log in')
  expect(html).toContain('href="/sign-up"')
})

test('sign-up renders the documented account fields', () => {
  const html = renderToStaticMarkup(
    <StaticRouter location="/sign-up">
      <AuthPage mode="sign-up" />
    </StaticRouter>,
  )

  expect(html).toContain('name="name"')
  expect(html).toContain('name="email"')
  expect(html).toContain('name="dob"')
  expect(html).toContain('name="password"')
  expect(html).toContain('name="confirmPassword"')
  expect(html).toContain('href="/sign-in"')
})
