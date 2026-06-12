import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function EventDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [event, setEvent]         = useState(null)
  const [loading, setLoading]     = useState(true)
  const [registering, setReg]     = useState(false)

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(r => setEvent(r.data.event))
      .catch(() => navigate('/events'))
      .finally(() => setLoading(false))
  }, [id])

  const register = async () => {
    if (!user) { toast.error('Please login to register'); return navigate('/login') }
    setReg(true)
    try {
      await api.post('/registrations', { eventId: id })
      toast.success('Registered successfully! 🎉')
      setEvent(prev => ({ ...prev, registeredCount: prev.registeredCount + 1 }))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setReg(false) }
  }

  if (loading) return <div className="card p-12 text-center animate-pulse text-ink-400">Loading event...</div>
  if (!event) return null

  const isFull    = event.registeredCount >= event.capacity
  const isPast    = new Date(event.date) < new Date()
  const pctFilled = Math.round((event.registeredCount / event.capacity) * 100)

  return (
    <div className="animate-fade-up max-w-3xl">
      <Link to="/events" className="text-sm text-ink-400 hover:text-brand-600 mb-6 inline-flex items-center gap-1">← Back to Events</Link>

      <div className="card p-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="badge bg-brand-50 text-brand-700 capitalize px-3 py-1">{event.category}</span>
            {event.price === 0
              ? <span className="badge bg-green-50 text-green-700 px-3 py-1">Free</span>
              : <span className="badge bg-accent-50 text-accent-700 px-3 py-1">₹{event.price}</span>
            }
            {isPast && <span className="badge bg-ink-100 text-ink-500 px-3 py-1">Past event</span>}
          </div>
          <h1 className="text-3xl font-bold font-display text-ink-900">{event.title}</h1>
          <p className="text-ink-500 mt-2">by {event.organizer?.name}</p>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            ['Date',     new Date(event.date).toLocaleDateString()],
            ['Time',     event.time],
            ['Location', event.location],
            ['Capacity', `${event.registeredCount}/${event.capacity}`],
          ].map(([k, v]) => (
            <div key={k} className="bg-ink-50 rounded-xl p-3">
              <p className="text-xs text-ink-400 uppercase tracking-wide">{k}</p>
              <p className="font-semibold text-ink-800 mt-0.5 text-sm">{v}</p>
            </div>
          ))}
        </div>

        {/* Capacity bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs text-ink-400 mb-1.5">
            <span>{event.registeredCount} registered</span>
            <span>{event.capacity - event.registeredCount} spots left</span>
          </div>
          <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${isFull ? 'bg-red-400' : pctFilled > 75 ? 'bg-accent-500' : 'bg-brand-500'}`}
              style={{ width: `${pctFilled}%` }}
            />
          </div>
        </div>

        {/* Description */}
        <div className="mb-6">
          <h2 className="section-title mb-3">About this Event</h2>
          <p className="text-ink-600 leading-relaxed whitespace-pre-line">{event.description}</p>
        </div>

        {/* Tags */}
        {event.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {event.tags.map(t => (
              <span key={t} className="badge bg-ink-100 text-ink-600 px-3 py-1">#{t}</span>
            ))}
          </div>
        )}

        {/* Register CTA */}
        <div className="border-t border-ink-100 pt-6">
          {!user ? (
            <div>
              <p className="text-sm text-ink-400 mb-3">Login to register for this event.</p>
              <Link to="/login" className="btn-primary">Login to Register</Link>
            </div>
          ) : isPast ? (
            <p className="text-sm text-ink-400">This event has already passed.</p>
          ) : isFull ? (
            <p className="text-sm text-red-500 font-medium">This event is fully booked.</p>
          ) : (
            <button onClick={register} disabled={registering} className="btn-primary px-8">
              {registering ? 'Registering...' : `Register${event.price > 0 ? ` — ₹${event.price}` : ' (Free)'}`}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
