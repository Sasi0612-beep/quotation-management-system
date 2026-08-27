export interface QuotationItem {
  id?: string
  quotation_id?: string
  product_name: string
  quantity: number
  unit_price: number
  discount: number
  amount: number
}

export interface Quotation {
  id: string
  user_id: string
  quotation_number: string
  customer_name: string
  company_name: string
  email: string
  phone: string
  quotation_date: string
  valid_until: string
  subtotal: number
  gst: number
  total: number
  created_at: string
  quotation_items?: QuotationItem[]
}

export interface QuotationForm {
  quotation_number: string
  quotation_date: string
  valid_until: string
  customer_name: string
  company_name: string
  email: string
  phone: string
  gst_rate: number
  items: QuotationItem[]
}
