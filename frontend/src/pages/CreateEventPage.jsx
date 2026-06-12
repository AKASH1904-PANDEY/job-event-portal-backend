import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'

export default function CreateEventPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', date: '', time: '',
    location: '', capacity: '', category: 'other', price: '0', tags: '',
  })

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        capacity: Number(form.capacity),
        price: Number(form.price) || 0,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      }
      const { data } = await api.post('/events', payload)
      toast.success(data.message)
      navigate(`/events/${data.event._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event')
    } finally { setLoading(false) }
  }

  return (
    <div className="animate-fade-up max-w-2xl">
      <h1 className="page-title mb-2">Create an Event</h1>
      <p className="text-ink-400 mb-6 text-sm">Your event will be reviewed by an admin before going live.</p>

      <form onSubmit={submit} className="card p-8 space-y-6">
        <div>
          <label className="label">Event Title *</label>
          <input name="title" required value={form.title} onChange={handle} className="input" placeholder="e.g. Web Dev Bootcamp 2025" />
        </div>

        <div>
          <label className="label">Description *</label>
          <textarea name="description" required value={form.description} onChange={handle}
            className="input resize-none" rows={5}
            placeholder="Describe your event — what will happen, who should attend, what they'll learn..." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Date *</label>
            <input name="date" type="date" required value={form.date} onChange={handle} className="input" />
          </div>
          <div>
            <label className="label">Time *</label>
            <input name="time" type="time" required value={form.time} onChange={handle} className="input" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Location *</label>
            <input name="location" required value={form.location} onChange={handle} className="input" placeholder="Venue or 'Online'" />
          </div>
          <div>
            <label className="label">Capacity *</label>
            <input name="capacity" type="number" min={1} required value={form.capacity} onChange={handle} className="input" placeholder="Max attendees" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Category</label>
            <select name="category" value={form.category} onChange={handle} className="input">
              {['conference','workshop','seminar','networking','webinar','other'].map(c => (
                <option key={c} value={c} className="capitalize">{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Price (₹, 0 = Free)</label>
            <input name="price" type="number" min={0} value={form.price} onChange={handle} className="input" placeholder="0" />
          </div>
        </div>

        <div>
          <label className="label">Tags (comma separated)</label>
          <input name="tags" value={form.tags} onChange={handle}
            className="input" placeholder="react, javascript, career, networking" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary px-8">
            {loading ? 'Submitting...' : 'Create Event'}
          </button>
          <button type="button" onClick={() => navigate('/events')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  )
}
