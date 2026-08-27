import { LogOut, FileText } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Header({ email }: { email?: string }) {
  return (
    <header className="header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-small"><FileText size={18} /></span>
          <strong>QuoteFlow</strong>
        </div>
        <div className="header-actions">
          <span className="user-email">{email}</span>
          <button className="secondary-button" onClick={() => supabase.auth.signOut()}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>
    </header>
  )
}
