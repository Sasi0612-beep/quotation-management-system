import { supabase } from './supabase'
import { calculateItem, calculateTotals } from './calculations'
import type {
  Quotation,
  QuotationForm,
  QuotationItem,
} from '../types'

export async function listQuotations(): Promise<Quotation[]> {
  const { data, error } = await supabase
    .from('quotations')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data ?? []) as Quotation[]
}

export async function getQuotation(
  id: string
): Promise<Quotation> {
  const { data, error } = await supabase
    .from('quotations')
    .select('*, quotation_items(*)')
    .eq('id', id)
    .single()

  if (error) throw error

  return data as Quotation
}

export async function createQuotation(
  form: QuotationForm,
  userId: string
) {
  const totals = calculateTotals(
    form.items,
    form.gst_rate
  )

  const quotationPayload = {
    user_id: userId,
    quotation_number:
      form.quotation_number.trim(),
    customer_name:
      form.customer_name.trim(),
    company_name:
      form.company_name.trim(),
    email:
      form.email.trim(),
    phone:
      form.phone.trim(),
    quotation_date:
      form.quotation_date,
    valid_until:
      form.valid_until,
    subtotal:
      totals.subtotal,
    gst:
      totals.gst,
    total:
      totals.total,
  }

  const {
    data: quotation,
    error: quotationError,
  } = await supabase
    .from('quotations')
    .insert(quotationPayload)
    .select()
    .single()

  if (quotationError) {
    throw quotationError
  }

  const itemsPayload =
    form.items.map((item) => {
      const amount =
        calculateItem(item).amount

      return {
        quotation_id:
          quotation.id,
        product_name:
          item.product_name.trim(),
        quantity:
          Number(item.quantity),
        unit_price:
          Number(item.unit_price),
        discount:
          Number(item.discount),
        amount,
      }
    })

  const {
    error: itemsError,
  } = await supabase
    .from('quotation_items')
    .insert(itemsPayload)

  if (itemsError) {
    await supabase
      .from('quotations')
      .delete()
      .eq('id', quotation.id)

    throw itemsError
  }

  return quotation as Quotation
}


/* =====================================================
   UPDATE QUOTATION
   ===================================================== */

export async function updateQuotation(
  id: string,
  form: QuotationForm,
  userId: string
) {
  const totals = calculateTotals(
    form.items,
    form.gst_rate
  )

  const quotationPayload = {
    quotation_number: form.quotation_number.trim(),
    customer_name: form.customer_name.trim(),
    company_name: form.company_name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    quotation_date: form.quotation_date,
    valid_until: form.valid_until,
    subtotal: totals.subtotal,
    gst: totals.gst,
    total: totals.total,
  }

  console.log('Updating quotation:', id)
  console.log('Phone being saved:', quotationPayload.phone)

  const {
    data: quotation,
    error: quotationError,
  } = await supabase
    .from('quotations')
    .update(quotationPayload)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (quotationError) {
    throw quotationError
  }

  console.log(
    'Quotation after update:',
    quotation
  )

  /*
   * Replace the quotation items with the
   * current items from the edit form.
   */
  const {
    error: deleteItemsError,
  } = await supabase
    .from('quotation_items')
    .delete()
    .eq('quotation_id', id)

  if (deleteItemsError) {
    throw deleteItemsError
  }

  const itemsPayload = form.items.map(
    (item) => {
      const amount =
        calculateItem(item).amount

      return {
        quotation_id: id,
        product_name:
          item.product_name.trim(),
        quantity:
          Number(item.quantity),
        unit_price:
          Number(item.unit_price),
        discount:
          Number(item.discount),
        amount,
      }
    }
  )

  const {
    error: itemsError,
  } = await supabase
    .from('quotation_items')
    .insert(itemsPayload)

  if (itemsError) {
    throw itemsError
  }

  return quotation as Quotation
}


/* =====================================================
   DELETE QUOTATION
   ===================================================== */

export async function deleteQuotation(
  id: string
) {
  const { error } =
    await supabase
      .from('quotations')
      .delete()
      .eq('id', id)

  if (error) {
    throw error
  }
}


/* =====================================================
   NORMALIZE PRODUCT ITEM
   ===================================================== */

export function normalizeItem(
  item?: Partial<QuotationItem>
): QuotationItem {
  return {
    product_name:
      item?.product_name ?? '',
    quantity:
      Number(item?.quantity ?? 1),
    unit_price:
      Number(item?.unit_price ?? 0),
    discount:
      Number(item?.discount ?? 0),
    amount:
      Number(item?.amount ?? 0),
  }
}