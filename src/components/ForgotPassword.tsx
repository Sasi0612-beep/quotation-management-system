import { FormEvent, useState } from 'react'
import { ArrowLeft, Mail, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'

interface Props {
  onBack: () => void
}

export default function ForgotPassword({ onBack }: Props) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!email) {
      setError('Please enter your email address.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)

    try {
      const redirectTo = `${window.location.origin}/reset-password`

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        { redirectTo }
      )

      if (resetError) throw resetError

      setMessage(
        'Password reset instructions have been sent to your email. Please check your inbox.'
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send password reset email.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <button className="back-button" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to login
        </button>

        <div className="brand-mark">
          <Mail size={26} />
        </div>

        <h1>Forgot Password?</h1>

        <p className="muted">
          Enter your email address and we'll send you a link to reset your
          password.
        </p>

        <form onSubmit={submit} className="stack">
          <label>
            Email
            <div className="input-with-icon">
              <Mail size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
          </label>

          {error && <div className="form-error">{error}</div>}

          {message && <div className="form-success">{message}</div>}

          <button className="primary-button full" disabled={loading}>
            <Send size={18} />
            {loading ? 'Sending…' : 'Send Reset Link'}
          </button>
        </form>
      </section>
    </main>
  )
}