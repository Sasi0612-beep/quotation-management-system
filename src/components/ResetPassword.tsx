import {
  FormEvent,
  useEffect,
  useState,
} from 'react'

import {
  Lock,
  Save,
} from 'lucide-react'

import { supabase } from '../lib/supabase'

interface Props {
  onComplete: () => void | Promise<void>
}

export default function ResetPassword({
  onComplete,
}: Props) {

  const [password, setPassword] =
    useState('')

  const [confirmPassword, setConfirmPassword] =
    useState('')

  const [loading, setLoading] =
    useState(false)

  const [ready, setReady] =
    useState(false)

  const [message, setMessage] =
    useState('')

  const [error, setError] =
    useState('')

  useEffect(() => {

    const {
      data: { subscription },
    } =
      supabase.auth.onAuthStateChange(
        (event) => {

          if (
            event ===
            'PASSWORD_RECOVERY'
          ) {
            setReady(true)
          }
        }
      )

    supabase.auth
      .getSession()
      .then(({ data }) => {

        if (data.session) {
          setReady(true)
        }

      })

    return () => {
      subscription.unsubscribe()
    }

  }, [])

  async function submit(
    event: FormEvent
  ) {

    event.preventDefault()

    setError('')
    setMessage('')

    if (
      !password ||
      !confirmPassword
    ) {
      setError(
        'Please enter and confirm your new password.'
      )
      return
    }

    if (password.length < 6) {
      setError(
        'Password must be at least 6 characters.'
      )
      return
    }

    if (
      password !==
      confirmPassword
    ) {
      setError(
        'Passwords do not match.'
      )
      return
    }

    setLoading(true)

    try {

      const {
        error: updateError,
      } =
        await supabase.auth.updateUser({
          password,
        })

      if (updateError) {
        throw updateError
      }

      setMessage(
        'Your password has been updated successfully.'
      )

      setPassword('')
      setConfirmPassword('')

      await onComplete()

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'Could not update your password.'
      )

    } finally {

      setLoading(false)

    }
  }

  return (
    <main className="auth-page">

      <section className="auth-card">

        <div className="brand-mark">
          <Lock size={26} />
        </div>

        <h1>
          Reset Password
        </h1>

        <p className="muted">
          Enter a new password for your
          QuoteFlow account.
        </p>

        {!ready && (
          <div className="form-error">
            This password reset link is
            invalid or has expired.
            Please request a new reset link.
          </div>
        )}

        {ready && (
          <form
            onSubmit={submit}
            className="stack"
          >

            <label>
              New Password

              <div className="input-with-icon">

                <Lock size={18} />

                <input
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(
                      e.target.value
                    )
                  }
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                />

              </div>
            </label>

            <label>
              Confirm Password

              <div className="input-with-icon">

                <Lock size={18} />

                <input
                  type="password"
                  value={
                    confirmPassword
                  }
                  onChange={(e) =>
                    setConfirmPassword(
                      e.target.value
                    )
                  }
                  placeholder="Enter password again"
                  autoComplete="new-password"
                />

              </div>
            </label>

            {error && (
              <div className="form-error">
                {error}
              </div>
            )}

            {message && (
              <div className="form-success">
                {message}
              </div>
            )}

            <button
              type="submit"
              className="primary-button full"
              disabled={loading}
            >
              <Save size={18} />

              {loading
                ? 'Updating…'
                : 'Update Password'}
            </button>

          </form>
        )}

      </section>

    </main>
  )
}