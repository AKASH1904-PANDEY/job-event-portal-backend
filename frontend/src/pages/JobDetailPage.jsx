import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function JobDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [job, setJob]           = useState(null)
  const [loading, setLoading]   = useState(true)
  const [applying, setApplying] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ coverLetter: '', resumeUrl: '' })

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then(r => setJob(r.data.job))
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false))
  }, [id])

  const applyNow = async e => {
    e.preventDefault()
    if (!user) { toast.error('Please login to apply'); return navigate('/login') }
    if (user.role !== 'user') { toast.error('Only job seekers can apply'); return }
    setApplying(true)
    try {
      await api.post('/applications', { jobId: id, ...form })
      toast.success('Application submitted!')
      setShowForm(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply')
    } finally { setApplying(false) }
  }

  if (loading) return <div className="card p-12 text-center text-ink-400 animate-pulse">Loading job details...</div>
  if (!job) return null

  return (
    <div className="animate-fade-up max-w-4xl">
      <Link to="/jobs" className="text-sm text-ink-400 hover:text-brand-600 mb-6 inline-flex items-center gap-1">← Back to Jobs</Link>

      <div className="card p-8 mb-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 font-bold text-xl font-display shrink-0">
            {job.company.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold font-display text-ink-900">{job.title}</h1>
            <p className="text-ink-500 mt-1">{job.company}</p>
            <div className="flex flex-wrap gap-3 mt-3 text-sm text-ink-500">
              <span>📍 {job.location}</span>
              <span>🕒 {job.jobType}</span>
              <span>💼 {job.experience}</span>
              {job.salary?.min && <span>💰 ₹{(job.salary.min/100000).toFixed(1)}L – ₹{(job.salary.max/100000).toFixed(1)}L</span>}
              {job.deadline && <span>⏰ Deadline: {new Date(job.deadline).toLocaleDateString()}</span>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            ['Category', job.category],
            ['Type', job.jobType],
            ['Experience', job.experience],
            ['Applicants', job.applicationsCount],
          ].map(([k, v]) => (
            <div key={k} className="bg-ink-50 rounded-xl p-3">
              <p className="text-xs text-ink-400 uppercase tracking-wide">{k}</p>
              <p className="font-semibold text-ink-800 capitalize mt-0.5">{v}</p>
            </div>
          ))}
        </div>

        {/* Description */}
        <div className="mb-6">
          <h2 className="section-title mb-3">Job Description</h2>
          <p className="text-ink-600 leading-relaxed whitespace-pre-line">{job.description}</p>
        </div>

        {/* Requirements */}
        {job.requirements?.length > 0 && (
          <div className="mb-6">
            <h2 className="section-title mb-3">Requirements</h2>
            <ul className="space-y-2">
              {job.requirements.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-ink-600 text-sm">
                  <span className="text-brand-500 mt-0.5">✓</span> {r}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Skills */}
        {job.skills?.length > 0 && (
          <div className="mb-6">
            <h2 className="section-title mb-3">Skills Required</h2>
            <div className="flex flex-wrap gap-2">
              {job.skills.map(s => (
                <span key={s} className="badge bg-brand-50 text-brand-700 px-3 py-1">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Apply button */}
        {user?.role === 'user' && (
          <div className="border-t border-ink-100 pt-6">
            {!showForm ? (
              <button onClick={() => setShowForm(true)} className="btn-primary px-8">Apply Now</button>
            ) : (
              <form onSubmit={applyNow} className="space-y-4">
                <h3 className="font-semibold text-ink-800">Your Application</h3>
                <div>
                  <label className="label">Cover Letter</label>
                  <textarea value={form.coverLetter} onChange={e => setForm(f => ({ ...f, coverLetter: e.target.value }))}
                    className="input resize-none" rows={5} placeholder="Tell us why you're a great fit..." />
                </div>
                <div>
                  <label className="label">Resume URL (optional)</label>
                  <input type="url" value={form.resumeUrl} onChange={e => setForm(f => ({ ...f, resumeUrl: e.target.value }))}
                    className="input" placeholder="https://drive.google.com/..." />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={applying} className="btn-primary">{applying ? 'Submitting...' : 'Submit Application'}</button>
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            )}
          </div>
        )}
        {!user && (
          <div className="border-t border-ink-100 pt-6">
            <p className="text-sm text-ink-400 mb-3">You must be logged in to apply.</p>
            <Link to="/login" className="btn-primary">Login to Apply</Link>
          </div>
        )}
      </div>
    </div>
  )
}
