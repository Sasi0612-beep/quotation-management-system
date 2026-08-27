import { useEffect, useMemo, useState } from 'react'
import {
  Eye,
  Trash2,
  Plus,
  Search,
  RefreshCw,
} from 'lucide-react'

import type { Quotation } from '../types'

import {
  deleteQuotation,
  listQuotations,
} from '../lib/quotationService'

import { formatCurrency } from '../lib/calculations'
import Loading from './Loading'

interface Props {
  onCreate: () => void
  onView: (id: string) => void
  notify: (
    type: 'success' | 'error',
    message: string
  ) => void
}

export default function QuotationList({
  onCreate,
  onView,
  notify,
}: Props) {
  const [quotations, setQuotations] =
    useState<Quotation[]>([])

  const [loading, setLoading] =
    useState(true)

  const [search, setSearch] =
    useState('')

  const [deleting, setDeleting] =
    useState<string | null>(null)

  async function load() {
    setLoading(true)

    try {
      const data = await listQuotations()
      setQuotations(data)
    } catch (err) {
      notify(
        'error',
        err instanceof Error
          ? err.message
          : 'Could not load quotations.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const filtered = useMemo(() => {
    const term = search
      .trim()
      .toLowerCase()

    if (!term) {
      return quotations
    }

    return quotations.filter((q) =>
      [
        q.quotation_number,
        q.customer_name,
        q.company_name,
        q.email,
      ].some((value) =>
        value
          .toLowerCase()
          .includes(term)
      )
    )
  }, [quotations, search])

  async function remove(id: string) {
    const confirmed =
      window.confirm(
        'Delete this quotation? This action cannot be undone.'
      )

    if (!confirmed) {
      return
    }

    setDeleting(id)

    try {
      await deleteQuotation(id)

      setQuotations((current) =>
        current.filter(
          (q) => q.id !== id
        )
      )

      notify(
        'success',
        'Quotation deleted.'
      )
    } catch (err) {
      notify(
        'error',
        err instanceof Error
          ? err.message
          : 'Could not delete quotation.'
      )
    } finally {
      setDeleting(null)
    }
  }

  return (
    <section>

      {/* PAGE HEADER */}

      <div className="page-title-row">

        <div>
          <h2>Quotations</h2>

          <p className="muted">
            Create and manage your software
            quotations.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={onCreate}
        >
          <Plus size={17} />
          New Quotation
        </button>

      </div>

      {/* SEARCH + REFRESH */}

      <div className="toolbar card">

        <div className="search-box">
          <Search size={18} />

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search quotation number, customer, company…"
          />
        </div>

        <button
          className="secondary-button"
          onClick={() => void load()}
          disabled={loading}
        >
          <RefreshCw size={16} />

          Refresh
        </button>

      </div>

      {/* QUOTATION TABLE */}

      <div className="card table-card">

        {loading ? (

          <Loading text="Loading quotations…" />

        ) : filtered.length === 0 ? (

          <div className="empty-state">

            <h3>
              {search
                ? 'No matching quotations'
                : 'No quotations yet'}
            </h3>

            <p className="muted">
              {search
                ? 'Try another search term.'
                : 'Create your first quotation to get started.'}
            </p>

            {!search && (
              <button
                className="primary-button"
                onClick={onCreate}
              >
                <Plus size={16} />
                Create Quotation
              </button>
            )}

          </div>

        ) : (

          <div className="table-wrap">

            <table className="quote-table">

              <thead>
                <tr>
                  <th>
                    Quotation Number
                  </th>

                  <th>
                    Customer
                  </th>

                  <th>
                    Amount
                  </th>

                  <th>
                    Date
                  </th>

                  <th>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>

                {filtered.map((q) => (

                  <tr key={q.id}>

                    <td>
                      <strong>
                        {q.quotation_number}
                      </strong>
                    </td>

                    <td>
                      <div>
                        {q.customer_name}
                      </div>

                      <span className="muted small">
                        {q.company_name ||
                          q.email}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {formatCurrency(
                          q.total
                        )}
                      </strong>
                    </td>

                    <td>
                      {new Date(
                        `${q.quotation_date}T00:00:00`
                      ).toLocaleDateString(
                        'en-IN'
                      )}
                    </td>

                    <td className="actions-cell">

                      {/* VIEW */}

                      <button
                        className="secondary-button compact"
                        onClick={() =>
                          onView(q.id)
                        }
                      >
                        <Eye size={15} />
                        View
                      </button>

                      {/* EDIT */}

                      {/* DELETE */}

                      <button
                        className="danger-button compact"
                        onClick={() =>
                          void remove(q.id)
                        }
                        disabled={
                          deleting === q.id
                        }
                      >
                        <Trash2 size={15} />

                        {deleting === q.id
                          ? 'Deleting…'
                          : 'Delete'}
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </section>
  )
}