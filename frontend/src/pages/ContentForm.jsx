import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import client from '../api/client'

const STATUSES = ['draft', 'assigned', 'in_progress', 'submitted', 'approved', 'rejected']

const defaultForm = {
  title: '',
  description: '',
  kol_id: '',
  status: 'draft',
  due_date: '',
  budget: '',
}

export default function ContentForm({ editMode }) {
  const [form, setForm] = useState(defaultForm)
  const [kols, setKols] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(!!editMode)
  const [error, setError] = useState('')
  const { id } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    client.get('/kols').then((res) => setKols(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!editMode || !id) return
    client.get(`/content/${id}`)
      .then((res) => {
        const d = res.data
        setForm({
          title: d.title || '',
          description: d.description || '',
          kol_id: d.kol_id ?? '',
          status: d.status || 'draft',
          due_date: d.due_date ? d.due_date.substring(0, 10) : '',
          budget: d.budget ?? '',
        })
      })
      .catch(() => setError('Failed to load content brief.'))
      .finally(() => setFetching(false))
  }, [editMode, id])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const payload = {
      ...form,
      kol_id: form.kol_id !== '' ? parseInt(form.kol_id, 10) : null,
      budget: form.budget !== '' ? parseFloat(form.budget) : null,
      due_date: form.due_date || null,
    }
    try {
      if (editMode) {
        await client.put(`/content/${id}`, payload)
      } else {
        await client.post('/content', payload)
      }
      navigate('/content')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save content brief.')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return <div className="spinner-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{editMode ? 'Edit Content Brief' : 'New Content Brief'}</h1>
        <button className="btn btn-secondary" onClick={() => navigate('/content')}>
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      <div className="card" style={{ maxWidth: 760 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              className="form-input"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="Content brief title"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the content requirements..."
            />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">KOL</label>
              <select className="form-select" name="kol_id" value={form.kol_id} onChange={handleChange}>
                <option value="">-- Select KOL --</option>
                {kols.map((k) => (
                  <option key={k.id} value={k.id}>{k.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" name="status" value={form.status} onChange={handleChange}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input
                className="form-input"
                type="date"
                name="due_date"
                value={form.due_date}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Budget ($)</label>
              <input
                className="form-input"
                type="number"
                name="budget"
                value={form.budget}
                onChange={handleChange}
                step="0.01"
                min="0"
                placeholder="0.00"
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : editMode ? 'Update Brief' : 'Create Brief'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/content')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
