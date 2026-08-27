import { useEffect, useState } from 'react'
import { ArrowLeft, Printer } from 'lucide-react'
import type { Quotation } from '../types'
import { getQuotation } from '../lib/quotationService'
import { formatCurrency } from '../lib/calculations'
import Loading from './Loading'

export default function QuotationView({ id, onBack, notify }: {
  id: string
  onBack: () => void
  notify: (type: 'success' | 'error', message: string) => void
}) {
  const [quotation, setQuotation] = useState<Quotation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getQuotation(id)
      .then(setQuotation)
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Could not load quotation.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loading text="Loading quotation…" />
  if (!quotation) return <div className="empty-state"><h3>Quotation not found</h3><button className="secondary-button" onClick={onBack}>Back</button></div>

  return (
    <section>
      <div className="page-title-row no-print">
        <div>
          <button className="back-button" onClick={onBack}><ArrowLeft size={17} /> Back to quotations</button>
          <h2>Quotation {quotation.quotation_number}</h2>
        </div>
        <button className="secondary-button" onClick={() => window.print()}><Printer size={17} /> Print</button>
      </div>

      <article className="quotation-paper">
        <div className="quote-header">
          <div><div className="quote-logo">QuoteFlow</div><span className="muted">Software Solutions</span></div>
          <div className="quote-heading"><span>QUOTATION</span><strong>{quotation.quotation_number}</strong></div>
        </div>

        <div className="quote-meta-grid">
          <div><span className="label">Bill To</span><strong>{quotation.customer_name}</strong><span>{quotation.company_name}</span><span>{quotation.email}</span><span>{quotation.phone}</span></div>
          <div><span className="label">Quotation Date</span><strong>{new Date(`${quotation.quotation_date}T00:00:00`).toLocaleDateString('en-IN')}</strong><span className="label">Valid Until</span><strong>{new Date(`${quotation.valid_until}T00:00:00`).toLocaleDateString('en-IN')}</strong></div>
        </div>

        <div className="table-wrap">
          <table className="quote-table">
            <thead><tr><th>#</th><th>Product / Service</th><th>Qty</th><th>Unit Price</th><th>Discount</th><th>Amount</th></tr></thead>
            <tbody>
              {(quotation.quotation_items ?? []).map((item, index) => (
                <tr key={item.id ?? index}>
                  <td>{index + 1}</td><td>{item.product_name}</td><td>{item.quantity}</td><td>{formatCurrency(item.unit_price)}</td><td>{item.discount}%</td><td><strong>{formatCurrency(item.amount)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="quote-total-box">
          <div><span>Subtotal</span><strong>{formatCurrency(quotation.subtotal)}</strong></div>
          <div><span>GST</span><strong>{formatCurrency(quotation.gst)}</strong></div>
          <div className="grand"><span>Grand Total</span><strong>{formatCurrency(quotation.total)}</strong></div>
        </div>

        <footer className="quote-footer">
          <p>Thank you for your business.</p>
          <p className="muted">This quotation is computer generated and does not require a signature.</p>
        </footer>
      </article>
    </section>
  )
}
