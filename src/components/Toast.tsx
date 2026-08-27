import { CheckCircle2, XCircle, X } from 'lucide-react'

interface ToastProps {
  type: 'success' | 'error'
  message: string
  onClose: () => void
}

export default function Toast({ type, message, onClose }: ToastProps) {
  return (
    <div className={`toast ${type}`}>
      {type === 'success' ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
      <span>{message}</span>
      <button className="icon-button" onClick={onClose} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  )
}
