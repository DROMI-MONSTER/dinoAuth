import { createBrowserRouter, Link, Navigate } from 'react-router-dom'
import { App } from './App'
import { AuthPage } from '../features/auth/pages/AuthPage'
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '../features/auth/pages/ResetPasswordPage'
import { VerifyEmailPage } from '../features/auth/pages/VerifyEmailPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/sign-in',
    element: <AuthPage mode="sign-in" />,
  },
  {
    path: '/dashboard',
    lazy: async () => {
      const { LeadsDashboard } = await import('../features/dashboard/pages/LeadsDashboard')
      return { Component: LeadsDashboard }
    },
  },
  {
    path: '/sign-up',
    element: <AuthPage mode="sign-up" />,
  },
  {
    path: '/verify-email',
    element: <VerifyEmailPage />,
  },
  {
    path: '/verify-email/:token',
    element: <VerifyEmailPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/reset-password/:token',
    element: <ResetPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/login',
    element: <Navigate to="/sign-in" replace />,
  },
  {
    path: '*',
    element: (
      <main className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="text-3xl font-semibold tracking-tight text-forest">Page not found</h1>
        <p className="mt-3 text-ink/75">That page is not part of this DinoAuth site.</p>
        <Link className="mt-6 inline-flex font-semibold text-leaf underline" to="/">
          Return to DinoAuth
        </Link>
      </main>
    ),
  },
])
