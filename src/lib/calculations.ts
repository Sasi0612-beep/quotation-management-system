import type { QuotationItem } from '../types'

export const roundCurrency = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100

export function calculateItem(item: Pick<QuotationItem, 'quantity' | 'unit_price' | 'discount'>) {
  const quantity = Number(item.quantity) || 0
  const unitPrice = Number(item.unit_price) || 0
  const discount = Number(item.discount) || 0

  const gross = quantity * unitPrice
  const discountAmount = gross * (discount / 100)
  const amount = gross - discountAmount

  return {
    gross: roundCurrency(gross),
    discountAmount: roundCurrency(discountAmount),
    amount: roundCurrency(amount),
  }
}

export function calculateTotals(items: QuotationItem[], gstRate: number) {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + calculateItem(item).amount, 0)
  )
  const gst = roundCurrency(subtotal * ((Number(gstRate) || 0) / 100))
  const total = roundCurrency(subtotal + gst)

  return { subtotal, gst, total }
}

export function createQuotationNumber() {
  const now = new Date()
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('')
  const suffix = Math.floor(1000 + Math.random() * 9000)
  return `QT-${date}-${suffix}`
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function addDays(dateString: string, days: number) {
  const date = new Date(`${dateString}T00:00:00`)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0)
}
