import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'

const CATEGORIES = ['conference','workshop','seminar','networking','webinar','other']

const catIcon = { conference:'🎤', workshop:'🛠️', seminar:'📚', networking:'🤝', webinar:'💻', other:'📅' }

export default function EventsPage() {
  const [events, setEvents]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [total, setTotal]       = useState(0)
  const [page, setPage]         = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [filters, setFilters] = useState({
    search: '', location: '', category: '', dateFrom: '', dateTo: '',
  })

  const fetchEvents = useCallback(async (p = 1) => {
    setLoading(true)
    try {
      const params = { page: p, limit: 9, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) }
      const { data } = await api.get('/events', { params })
      setEvents(data.events)
      setTotal(data.total)
      setPage(data.currentPage)
      setTotalPages(data.totalPages)
    } catch {
      setEvents([])
    } finally { setLoading(false) }
  }, [filters])

  useEffect(() => { fetchEvents(1) }, [fetchEvents])

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }))
  const clearFilters = () => setFilters({ search:'', location:'', category:'', dateFrom:'', dateTo:'' })
  const spotsLeft = e => e.capacity - e.registeredCount
  const isFull = e => e.registeredCount >= e.capacity

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <h1 className="page-title">Events</h1>
        <p className="text-ink-400 mt-1">{total} upcoming events</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="card p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-ink-800 text-sm">Filters</h3>
              <button onClick={clearFilters} className="text-xs text-brand-600 hover:underline">Clear</button>
            </div>
            <div>
              <label className="label">Search</label>
              <input value={filters.search} onChange={e => setFilter('search', e.target.value)}
                className="input" placeholder="Event name..." />
            </div>
            <div>
              <label className="label">Location</label>
              <input value={filters.location} onChange={e => setFilter('location', e.target.value)}
                className="input" placeholder="City..." />
            </div>
            <div>
              <label className="label">Category</label>
              <select value={filters.category} onChange={e => setFilter('category', e.target.value)} className="input">
                <option value="">All categories</option>
                {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">From date</label>
              <input type="date" value={filters.dateFrom} onChange={e => setFilter('dateFrom', e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">To date</label>
              <input type="date" value={filters.dateTo} onChange={e => setFilter('dateTo', e.target.value)} className="input" />
            </div>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="card p-5 animate-pulse h-40" />)}
            </div>
          ) : events.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-2xl mb-2">🗓️</p>
              <p className="font-semibold text-ink-700">No events found</p>
              <p className="text-sm text-ink-400 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {events.map(event => (
                  <Link key={event._id} to={`/events/${event._id}`}
                    className="card p-5 hover:border-brand-300 hover:shadow-md transition-all duration-150 group flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl">{catIcon[event.category] || '📅'}</span>
                      {isFull(event)
                        ? <span className="badge bg-red-50 text-red-600">Full</span>
                        : <span className="badge bg-green-50 text-green-700">{spotsLeft(event)} left</span>
                      }
                    </div>
                    <h3 className="font-semibold text-ink-900 group-hover:text-brand-700 transition-colors leading-snug">{event.title}</h3>
                    <p className="text-xs text-ink-400 mt-1 capitalize">{event.category}</p>
                    <div className="mt-3 space-y-1 text-xs text-ink-500">
                      <div>📍 {event.location}</div>
                      <div>🗓️ {new Date(event.date).toLocaleDateString()}</div>
                      <div>🕒 {event.time}</div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-ink-100 flex items-center justify-between text-xs text-ink-400">
                      <span>{event.registeredCount}/{event.capacity} registered</span>
                      <span>{event.price > 0 ? `₹${event.price}` : 'Free'}</span>
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <button disabled={page === 1} onClick={() => fetchEvents(page - 1)} className="btn-secondary disabled:opacity-40">← Prev</button>
                  <span className="flex items-center text-sm text-ink-500 px-3">Page {page} of {totalPages}</span>
                  <button disabled={page === totalPages} onClick={() => fetchEvents(page + 1)} className="btn-secondary disabled:opacity-40">Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
