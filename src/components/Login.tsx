import { FormEvent, useState } from 'react'
import {
  LogIn,
  Mail,
  Lock,
  FileText,
  ArrowLeft,
  KeyRound,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type Mode = 'login' | 'signup' | 'forgot'

export default function Login() {
  const [mode, setMode] = useState<Mode>('login')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [loading, setLoading] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()

    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Email is required.')
      return
    }

    if (mode !== 'forgot' && !password) {
      setError('Password is required.')
      return
    }

    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      // LOGIN
      if (mode === 'login') {
        const { error: signInError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })

        if (signInError) {
          throw signInError
        }
      }

      // SIGN UP
      if (mode === 'signup') {
        const { data, error: signUpError } =
          await supabase.auth.signUp({
            email: email.trim(),
            password,
          })

        if (signUpError) {
          throw signUpError
        }

        if (!data.session) {
          setMessage(
            'Account created. Check your email to confirm your account, then log in.'
          )
        }
      }

      // FORGOT PASSWORD
      if (mode === 'forgot') {
        const redirectTo =
          `${window.location.origin}/?reset-password=1`

        const { error: resetError } =
          await supabase.auth.resetPasswordForEmail(
            email.trim(),
            {
              redirectTo,
            }
          )

        if (resetError) {
          throw resetError
        }

        setMessage(
          'If an account exists for this email, a password reset link has been sent. Please check your inbox.'
        )
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // ==============================
  // FORGOT PASSWORD SCREEN
  // ==============================

  if (mode === 'forgot') {
    return (
      <main className="auth-page">
        <section className="auth-card">

          <div className="brand-mark">
            <KeyRound size={26} />
          </div>

          <h1>Reset Password</h1>

          <p className="muted">
            Enter your email address and we'll send you
            a password reset link.
          </p>

          <form
            onSubmit={submit}
            className="stack"
          >
            <label>
              Email

              <div className="input-with-icon">
                <Mail size={18} />

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  placeholder="you@example.com"
                  autoComplete="email"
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
              <Mail size={18} />

              {loading
                ? 'Sending…'
                : 'Send Reset Link'}
            </button>

            <button
              type="button"
              className="secondary-button full"
              onClick={() => {
                setMode('login')
                setError('')
                setMessage('')
              }}
            >
              <ArrowLeft size={17} />
              Back to Login
            </button>
          </form>
        </section>
      </main>
    )
  }

  // ==============================
  // LOGIN / SIGNUP SCREEN
  // ==============================

  return (
    <main className="auth-page">
      <section className="auth-card">

        <div className="brand-mark">
          <FileText size={26} />
        </div>

        <h1>QuoteFlow</h1>

        <p className="muted">
          Software Quotation Management System
        </p>

        <div className="auth-tabs">

          <button
            type="button"
            className={
              mode === 'login'
                ? 'active'
                : ''
            }
            onClick={() => {
              setMode('login')
              setError('')
              setMessage('')
            }}
          >
            Login
          </button>

          <button
            type="button"
            className={
              mode === 'signup'
                ? 'active'
                : ''
            }
            onClick={() => {
              setMode('signup')
              setError('')
              setMessage('')
            }}
          >
            Create account
          </button>

        </div>

        <form
          onSubmit={submit}
          className="stack"
        >

          {/* EMAIL */}

          <label>
            Email

            <div className="input-with-icon">
              <Mail size={18} />

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
          </label>

          {/* PASSWORD */}

          <label>
            Password

            <div className="input-with-icon">
              <Lock size={18} />

              <input
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="Minimum 6 characters"
                autoComplete={
                  mode === 'login'
                    ? 'current-password'
                    : 'new-password'
                }
              />
            </div>
          </label>

          {/* FORGOT PASSWORD */}

          {mode === 'login' && (
            <div className="forgot-row">
              <button
                type="button"
                className="forgot-button"
                onClick={() => {
                  setMode('forgot')
                  setError('')
                  setMessage('')
                }}
              >
                Forgot password?
              </button>
            </div>
          )}

          {/* ERROR */}

          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

          {/* SUCCESS */}

          {message && (
            <div className="form-success">
              {message}
            </div>
          )}

          {/* SUBMIT */}

          <button
            type="submit"
            className="primary-button full"
            disabled={loading}
          >
            <LogIn size={18} />

            {loading
              ? 'Please wait…'
              : mode === 'login'
                ? 'Login'
                : 'Create account'}
          </button>

        </form>
      </section>
    </main>
  )
}