import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Trash2,
  Save,
  ArrowLeft,
} from 'lucide-react'

import type {
  QuotationForm as QuotationFormType,
  QuotationItem,
} from '../types'

import {
  addDays,
  calculateItem,
  calculateTotals,
  createQuotationNumber,
  formatCurrency,
  todayIso,
} from '../lib/calculations'

import {
  createQuotation,
  getQuotation,
  normalizeItem,
  updateQuotation,
} from '../lib/quotationService'

interface Props {
  userId: string
  quotationId?: string
  onSaved: () => void
  onCancel: () => void
  notify: (
    type: 'success' | 'error',
    message: string
  ) => void
}

const initialForm =
  (): QuotationFormType => {
    const today = todayIso()

    return {
      quotation_number:
        createQuotationNumber(),

      quotation_date: today,

      valid_until:
        addDays(today, 30),

      customer_name: '',
      company_name: '',
      email: '',
      phone: '',

      gst_rate: 18,

      items: [
        normalizeItem(),
      ],
    }
  }

export default function QuotationForm({
  userId,
  quotationId,
  onSaved,
  onCancel,
  notify,
}: Props) {

  const isEditMode =
    Boolean(quotationId)

  const [form, setForm] =
    useState<QuotationFormType>(
      initialForm
    )

  const [loadingQuotation, setLoadingQuotation] =
    useState(isEditMode)

  const [saving, setSaving] =
    useState(false)

  /*
   * Load existing quotation when
   * the form is opened in Edit mode.
   */
  useEffect(() => {
  if (!quotationId) {
    setForm(initialForm())
    setLoadingQuotation(false)
    return
  }

  // Store the narrowed value in a constant.
  // This is definitely a string from this point onward.
  const id = quotationId

  let cancelled = false

  async function loadQuotation() {
    setLoadingQuotation(true)

    try {
      const quotation =
        await getQuotation(id)

      if (cancelled) {
        return
      }

      /*
       * The database stores GST as an amount,
       * while the form uses GST as a percentage.
       *
       * Calculate the percentage when loading
       * an existing quotation.
       */
      let gstRate = 18

      if (
        quotation.subtotal > 0 &&
        quotation.gst >= 0
      ) {
        gstRate =
          (quotation.gst /
            quotation.subtotal) *
          100
      }

      const items =
        (quotation.quotation_items ?? [])
          .map((item) =>
            normalizeItem(item)
          )

      setForm({
        quotation_number:
          quotation.quotation_number,

        quotation_date:
          quotation.quotation_date,

        valid_until:
          quotation.valid_until,

        customer_name:
          quotation.customer_name,

        company_name:
          quotation.company_name,

        email:
          quotation.email,

        phone:
          quotation.phone,

        gst_rate:
          Number(gstRate.toFixed(2)),

        items:
          items.length > 0
            ? items
            : [normalizeItem()],
      })

    } catch (err) {
      if (!cancelled) {
        notify(
          'error',
          err instanceof Error
            ? err.message
            : 'Could not load quotation.'
        )
      }
    } finally {
      if (!cancelled) {
        setLoadingQuotation(false)
      }
    }
  }

  void loadQuotation()

  return () => {
    cancelled = true
  }
}, [quotationId, notify])

  const totals = useMemo(
    () =>
      calculateTotals(
        form.items,
        form.gst_rate
      ),
    [
      form.items,
      form.gst_rate,
    ]
  )

  function updateField(
    field: keyof Omit<
      QuotationFormType,
      'items'
    >,
    value: string | number
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function updateItem(
    index: number,
    field: keyof QuotationItem,
    value: string | number
  ) {
    setForm((current) => {
      const items = [
        ...current.items,
      ]

      const item = {
        ...items[index],
        [field]: value,
      }

      const calc =
        calculateItem(item)

      item.amount = calc.amount

      items[index] = item

      return {
        ...current,
        items,
      }
    })
  }

  function addItem() {
    setForm((current) => ({
      ...current,

      items: [
        ...current.items,
        normalizeItem(),
      ],
    }))
  }

  function removeItem(index: number) {
    if (form.items.length === 1) {
      return
    }

    setForm((current) => ({
      ...current,

      items:
        current.items.filter(
          (_, itemIndex) =>
            itemIndex !== index
        ),
    }))
  }

  function validate() {
    if (
      !form.customer_name.trim()
    ) {
      return 'Customer name is required.'
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email
      )
    ) {
      return 'Please enter a valid email.'
    }

    if (!form.quotation_date) {
      return 'Quotation date is required.'
    }

    if (!form.items.length) {
      return 'At least one product is required.'
    }

    if (
      form.items.some(
        (item) =>
          !item.product_name.trim()
      )
    ) {
      return 'Product name is required for every row.'
    }

    if (
      form.items.some(
        (item) =>
          Number(item.quantity) <= 0
      )
    ) {
      return 'Quantity must be greater than 0.'
    }

    if (
      form.items.some(
        (item) =>
          Number(item.unit_price) < 0
      )
    ) {
      return 'Price cannot be negative.'
    }

    if (
      form.items.some(
        (item) =>
          Number(item.discount) < 0 ||
          Number(item.discount) > 100
      )
    ) {
      return 'Discount must be between 0% and 100%.'
    }

    if (
      Number(form.gst_rate) < 0 ||
      Number(form.gst_rate) > 100
    ) {
      return 'GST must be between 0% and 100%.'
    }

    return ''
  }

  async function save() {
    const validationError =
      validate()

    if (validationError) {
      notify(
        'error',
        validationError
      )
      return
    }

    setSaving(true)

    try {

      if (isEditMode && quotationId) {

        await updateQuotation(
          quotationId,
          form,
          userId
        )

        notify(
          'success',
          'Quotation updated successfully.'
        )

      } else {

        await createQuotation(
          form,
          userId
        )

        notify(
          'success',
          'Quotation saved successfully.'
        )
      }

      onSaved()

    } catch (err) {

      notify(
        'error',
        err instanceof Error
          ? err.message
          : isEditMode
            ? 'Could not update quotation.'
            : 'Could not save quotation.'
      )

    } finally {
      setSaving(false)
    }
  }

  /*
   * Show loading screen while
   * an existing quotation is being
   * loaded into the edit form.
   */
  if (loadingQuotation) {
    return (
      <section>
        <div className="card">
          <p className="muted">
            Loading quotation for editing…
          </p>
        </div>
      </section>
    )
  }

  return (
    <section>

      {/* PAGE HEADER */}

      <div className="page-title-row">

        <div>

          <button
            className="back-button"
            onClick={onCancel}
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <h2>
            {isEditMode
              ? 'Edit Quotation'
              : 'Create Quotation'}
          </h2>

          <p className="muted">
            {isEditMode
              ? 'Update customer, product and quotation details.'
              : 'Enter customer and product details. Totals update automatically.'}
          </p>

        </div>

        <button
          className="primary-button"
          onClick={() => void save()}
          disabled={saving}
        >
          <Save size={17} />

          {saving
            ? isEditMode
              ? 'Updating…'
              : 'Saving…'
            : isEditMode
              ? 'Update Quotation'
              : 'Save Quotation'}
        </button>

      </div>

      <div className="form-grid">

        {/* CUSTOMER INFORMATION */}

        <div className="card">

          <h3>
            Customer Information
          </h3>

          <div className="grid-2">

            <label>
              Customer Name *

              <input
                value={
                  form.customer_name
                }
                onChange={(e) =>
                  updateField(
                    'customer_name',
                    e.target.value
                  )
                }
                placeholder="John Doe"
              />
            </label>

            <label>
              Company Name

              <input
                value={
                  form.company_name
                }
                onChange={(e) =>
                  updateField(
                    'company_name',
                    e.target.value
                  )
                }
                placeholder="Acme Software Pvt Ltd"
              />
            </label>

            <label>
              Email *

              <input
                type="email"
                value={
                  form.email
                }
                onChange={(e) =>
                  updateField(
                    'email',
                    e.target.value
                  )
                }
                placeholder="john@acme.com"
              />
            </label>

            <label>
              Phone

              <input
                value={
                  form.phone
                }
                onChange={(e) =>
                  updateField(
                    'phone',
                    e.target.value
                  )
                }
                placeholder="+91 98765 43210"
              />
            </label>

          </div>

        </div>

        {/* QUOTATION INFORMATION */}

        <div className="card">

          <h3>
            Quotation Information
          </h3>

          <div className="grid-3">

            <label>
              Quotation Number

              <input
                value={
                  form.quotation_number
                }
                onChange={(e) =>
                  updateField(
                    'quotation_number',
                    e.target.value
                  )
                }
              />
            </label>

            <label>
              Quotation Date *

              <input
                type="date"
                value={
                  form.quotation_date
                }
                onChange={(e) =>
                  updateField(
                    'quotation_date',
                    e.target.value
                  )
                }
              />
            </label>

            <label>
              Valid Until

              <input
                type="date"
                value={
                  form.valid_until
                }
                onChange={(e) =>
                  updateField(
                    'valid_until',
                    e.target.value
                  )
                }
              />
            </label>

          </div>

        </div>

        {/* PRODUCTS */}

        <div className="card wide">

          <div className="section-heading">

            <div>

              <h3>
                Products / Services
              </h3>

              <p className="muted">
                Gross = Quantity × Unit Price;
                Net = Gross − Discount.
              </p>

            </div>

            <button
              className="secondary-button"
              onClick={addItem}
              type="button"
            >
              <Plus size={16} />
              Add Product
            </button>

          </div>

          <div className="table-wrap">

            <table className="quote-table">

              <thead>

                <tr>
                  <th>
                    Product / Service
                  </th>

                  <th>
                    Qty
                  </th>

                  <th>
                    Unit Price
                  </th>

                  <th>
                    Discount %
                  </th>

                  <th>
                    Net Amount
                  </th>

                  <th></th>
                </tr>

              </thead>

              <tbody>

                {form.items.map(
                  (item, index) => (

                    <tr key={index}>

                      <td>
                        <input
                          value={
                            item.product_name
                          }
                          onChange={(e) =>
                            updateItem(
                              index,
                              'product_name',
                              e.target.value
                            )
                          }
                          placeholder="Accounting Software"
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="1"
                          value={
                            item.quantity
                          }
                          onChange={(e) =>
                            updateItem(
                              index,
                              'quantity',
                              Number(
                                e.target.value
                              )
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            item.unit_price
                          }
                          onChange={(e) =>
                            updateItem(
                              index,
                              'unit_price',
                              Number(
                                e.target.value
                              )
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={
                            item.discount
                          }
                          onChange={(e) =>
                            updateItem(
                              index,
                              'discount',
                              Number(
                                e.target.value
                              )
                            )
                          }
                        />
                      </td>

                      <td className="amount-cell">
                        {formatCurrency(
                          calculateItem(
                            item
                          ).amount
                        )}
                      </td>

                      <td>

                        <button
                          type="button"
                          className="danger-icon"
                          disabled={
                            form.items.length ===
                            1
                          }
                          onClick={() =>
                            removeItem(index)
                          }
                          aria-label="Remove product"
                        >
                          <Trash2 size={17} />
                        </button>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* TOTALS */}

        <div className="card totals-card">

          <h3>
            Summary
          </h3>

          <div className="summary-row">

            <span>
              Subtotal
            </span>

            <strong>
              {formatCurrency(
                totals.subtotal
              )}
            </strong>

          </div>

          <div className="summary-row gst-row">

            <label>
              GST

              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={
                  form.gst_rate
                }
                onChange={(e) =>
                  updateField(
                    'gst_rate',
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              %
            </label>

            <strong>
              {formatCurrency(
                totals.gst
              )}
            </strong>

          </div>

          <div className="summary-row grand-total">

            <span>
              Grand Total
            </span>

            <strong>
              {formatCurrency(
                totals.total
              )}
            </strong>

          </div>

        </div>

      </div>

    </section>
  )
}