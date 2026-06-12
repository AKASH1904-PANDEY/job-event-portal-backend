import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const { data } = await api.get('/registrations/my')
      setRegistrations(data.registrations)
    } catch { setRegistrations([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const cancel = async (id) => {
    if (!confirm('Cancel this registration?')) return
    try {
      await api.delete(`/registrations/${id}`)
      toast.success('Registration cancelled')
      setRegistrations(prev => prev.filter(r => r._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel')
    }
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <h1 className="page-title">My Registrations</h1>
        <p className="text-ink-400 mt-1">{registrations.length} event registration{registrations.length !== 1 ? 's' : ''}</p>
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="card p-5 animate-pulse h-20" />)}</div>
      ) : registrations.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-3xl mb-3">🎟️</p>
          <p className="font-semibold text-ink-700">No event registrations yet</p>
          <p className="text-sm text-ink-400 mt-1 mb-4">Browse events and register for one!</p>
          <Link to="/events" className="btn-primary">Browse Events</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {registrations.map(reg => {
            const isPast = reg.event && new Date(reg.event.date) < new Date()
            return (
              <div key={reg._id} className="card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accent-50 flex items-center justify-center text-xl shrink-0">🎟️</div>
                <div className="flex-1 min-w-0">
                  <Link to={`/events/${reg.event?._id}`} className="font-semibold text-ink-900 hover:text-brand-700 transition-colors">
                    {reg.event?.title || 'Deleted Event'}
                  </Link>
                  <div className="text-xs text-ink-400 mt-1 flex flex-wrap gap-3">
                    {reg.event?.date && <span>🗓️ {new Date(reg.event.date).toLocaleDateString()}</span>}
                    {reg.event?.location && <span>📍 {reg.event.location}</span>}
                  </div>
                  <p className="text-xs text-ink-300 mt-1">Ticket: <span className="font-mono">{reg.ticketNumber}</span></p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`badge capitalize ${reg.status === 'confirmed' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {reg.status}
                  </span>
                  {!isPast && reg.status === 'confirmed' && (
                    <button onClick={() => cancel(reg._id)} className="btn-danger text-xs px-3 py-1.5">Cancel</button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
