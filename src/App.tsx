import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'

import Login from './components/Login'
import Header from './components/Header'
import QuotationList from './components/QuotationList'
import QuotationForm from './components/QuotationForm'
import QuotationView from './components/QuotationView'
import ResetPassword from './components/ResetPassword'
import Toast from './components/Toast'
import Loading from './components/Loading'

type Page = 'list' | 'create' | 'view'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [page, setPage] = useState<Page>('list')

  const [viewId, setViewId] = useState<string | null>(null)

  const [toast, setToast] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  /*
   * Supabase redirects the user back to:
   *
   * ?reset-password=1
   *
   * after clicking the password reset email.
   */
  const [passwordRecovery, setPasswordRecovery] =
    useState(() => {
      return (
        new URLSearchParams(
          window.location.search
        ).get('reset-password') === '1'
      )
    })

  useEffect(() => {
    /*
     * Get the current logged-in session.
     */
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })

    /*
     * Listen for authentication changes.
     */
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        setSession(nextSession)
        setAuthLoading(false)

        /*
         * Supabase sends this event when the user
         * arrives through a password recovery link.
         */
        if (event === 'PASSWORD_RECOVERY') {
          setPasswordRecovery(true)
          return
        }

        /*
         * If the user logs out, return to the
         * quotation list page.
         */
        if (!nextSession) {
          setPage('list')
          setViewId(null)
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  /*
   * Show a temporary notification.
   */
  function notify(
    type: 'success' | 'error',
    message: string
  ) {
    setToast({
      type,
      message,
    })

    window.setTimeout(() => {
      setToast(null)
    }, 4500)
  }

  /*
   * Authentication is still starting.
   */
  if (authLoading) {
    return (
      <Loading text="Starting QuoteFlow…" />
    )
  }

  /*
   * Password recovery screen.
   *
   * The user reaches this screen after clicking
   * the password reset email.
   */
  if (passwordRecovery) {
    return (
      <ResetPassword
        onComplete={async () => {
          /*
           * End the recovery session after the
           * password has successfully changed.
           */
          await supabase.auth.signOut()

          setPasswordRecovery(false)
          setSession(null)
          setPage('list')
          setViewId(null)

          /*
           * Remove the reset-password query parameter
           * from the browser URL.
           */
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          )
        }}
      />
    )
  }

  /*
   * User is not logged in.
   *
   * Your current Login.tsx expects the
   * onForgotPassword prop.
   *
   * The actual forgot-password form is already
   * handled inside Login.tsx through its "forgot"
   * mode, so this callback does not need to change
   * the App page.
   */
  if (!session) {
    return (
      <Login/>
    )
  }

  const user = session.user

  return (
    <>
      <Header email={user.email} />

      <main className="container main-content">
        {/*
         * QUOTATION LIST
         *
         * Shows all quotations and allows:
         * - Create
         * - View
         * - Delete
         * - Search
         */}
        {page === 'list' && (
          <QuotationList
            onCreate={() => {
              setPage('create')
            }}
            onView={(id) => {
              setViewId(id)
              setPage('view')
            }}
            notify={notify}
          />
        )}

        {/*
         * CREATE QUOTATION
         */}
        {page === 'create' && (
          <QuotationForm
            userId={user.id}
            onSaved={() => {
              setPage('list')
            }}
            onCancel={() => {
              setPage('list')
            }}
            notify={notify}
          />
        )}

        {/*
         * VIEW QUOTATION
         */}
        {page === 'view' && viewId && (
          <QuotationView
            id={viewId}
            onBack={() => {
              setViewId(null)
              setPage('list')
            }}
            notify={notify}
          />
        )}
      </main>

     {/* Toast notification */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </>
  )
}