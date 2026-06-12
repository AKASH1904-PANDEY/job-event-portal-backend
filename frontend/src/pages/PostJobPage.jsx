import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'

export default function PostJobPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', company: '', description: '', location: '',
    jobType: 'full-time', category: 'technology', experience: 'fresher',
    salaryMin: '', salaryMax: '', deadline: '',
    requirements: '', skills: '',
  })

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        salary: { min: Number(form.salaryMin) || undefined, max: Number(form.salaryMax) || undefined },
        requirements: form.requirements.split('\n').map(r => r.trim()).filter(Boolean),
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      }
      const { data } = await api.post('/jobs', payload)
      toast.success('Job posted successfully!')
      navigate(`/jobs/${data.job._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job')
    } finally { setLoading(false) }
  }

  return (
    <div className="animate-fade-up max-w-2xl">
      <h1 className="page-title mb-6">Post a Job</h1>

      <form onSubmit={submit} className="card p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Job Title *</label>
            <input name="title" required value={form.title} onChange={handle} className="input" placeholder="e.g. Senior React Developer" />
          </div>
          <div>
            <label className="label">Company *</label>
            <input name="company" required value={form.company} onChange={handle} className="input" placeholder="Your company name" />
          </div>
        </div>

        <div>
          <label className="label">Description *</label>
          <textarea name="description" required value={form.description} onChange={handle}
            className="input resize-none" rows={5} placeholder="Describe the role, responsibilities, and what you're looking for..." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Location *</label>
            <input name="location" required value={form.location} onChange={handle} className="input" placeholder="Bhopal, MP / Remote" />
          </div>
          <div>
            <label className="label">Application Deadline</label>
            <input name="deadline" type="date" value={form.deadline} onChange={handle} className="input" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Job Type</label>
            <select name="jobType" value={form.jobType} onChange={handle} className="input">
              {['full-time','part-time','contract','internship','remote'].map(t => (
                <option key={t} value={t} className="capitalize">{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Category</label>
            <select name="category" value={form.category} onChange={handle} className="input">
              {['technology','marketing','design','sales','finance','hr','other'].map(c => (
                <option key={c} value={c} className="capitalize">{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Experience</label>
            <select name="experience" value={form.experience} onChange={handle} className="input">
              {['fresher','1-2 years','2-5 years','5+ years'].map(e => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Min Salary (₹/year)</label>
            <input name="salaryMin" type="number" value={form.salaryMin} onChange={handle} className="input" placeholder="e.g. 500000" />
          </div>
          <div>
            <label className="label">Max Salary (₹/year)</label>
            <input name="salaryMax" type="number" value={form.salaryMax} onChange={handle} className="input" placeholder="e.g. 900000" />
          </div>
        </div>

        <div>
          <label className="label">Requirements (one per line)</label>
          <textarea name="requirements" value={form.requirements} onChange={handle}
            className="input resize-none" rows={4}
            placeholder={"Bachelor's degree in CS\n2+ years React experience\nStrong problem-solving skills"} />
        </div>

        <div>
          <label className="label">Skills Required (comma separated)</label>
          <input name="skills" value={form.skills} onChange={handle}
            className="input" placeholder="React, Node.js, MongoDB, TypeScript" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary px-8">
            {loading ? 'Posting...' : 'Post Job'}
          </button>
          <button type="button" onClick={() => navigate('/jobs')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  )
}
