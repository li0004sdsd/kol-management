import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import client from '../api/client'

const defaultForm = {
  kol_id: '',
  content_brief_id: '',
  views: '',
  likes: '',
  comments: '',
  shares: '',
  conversions: '',
  revenue_generated: '',
  recorded_at: '',
}

export default function PerformanceForm({ editMode }) {
  const [form, setForm] = useState(defaultForm)
  const [kols, setKols] = useState([])
  const [contentBriefs, setContentBriefs] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(!!editMode)
  const [error, setError] = useState('')
  const { id } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    client.get('/kols').then((res) => setKols(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!form.kol_id) {
      setContentBriefs([])
      return
    }
    client.get('/content', { params: { kol_id: form.kol_id } })
      .then((res) => setContentBriefs(res.data))
      .catch(() => setContentBriefs([]))
  }, [form.kol_id])

  useEffect(() => {
    if (!editMode || !id) return
    client.get(`/performance/${id}`)
      .then((res) => {
        const d = res.data
        const recordedAt = d.recorded_at
          ? new Date(d.recorded_at).toISOString().slice(0, 16)
          : ''
        setForm({
          kol_id: d.kol_id ?? '',
          content_brief_id: d.content_brief_id ?? '',
          views: d.views ?? '',
          likes: d.likes ?? '',
          comments: d.comments ?? '',
          shares: d.shares ?? '',
          conversions: d.conversions ?? '',
          revenue_generated: d.revenue_generated ?? '',
          recorded_at: recordedAt,
        })
      })
      .catch(() => setError('Failed to load performance record.'))
      .finally(() => setFetching(false))
  }, [editMode, id])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const toInt = (v) => (v !== '' ? parseInt(v, 10) : null)
    const toFloat = (v) => (v !== '' ? parseFloat(v) : null)
    const payload = {
      kol_id: toInt(form.kol_id),
      content_brief_id: toInt(form.content_brief_id),
      views: toInt(form.views),
      likes: toInt(form.likes),
      comments: toInt(form.comments),
      shares: toInt(form.shares),
      conversions: toInt(form.conversions),
      revenue_generated: toFloat(form.revenue_generated),
      recorded_at: form.recorded_at || null,
    }
    try {
      if (editMode) {
        await client.put(`/performance/${id}`, payload)
      } else {
        await client.post('/performance', payload)
      }
      navigate('/performance')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save performance metrics.')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return <div className="spinner-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{editMode ? 'Edit Performance Metrics' : 'Add Performance Metrics'}</h1>
        <button className="btn btn-secondary" onClick={() => navigate('/performance')}>
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      <div className="card" style={{ maxWidth: 760 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">KOL *</label>
              <select
                className="form-select"
                name="kol_id"
                value={form.kol_id}
                onChange={handleChange}
                required
              >
                <option value="">-- Select KOL --</option>
                {kols.map((k) => (
                  <option key={k.id} value={k.id}>{k.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Content Brief</label>
              <select
                className="form-select"
                name="content_brief_id"
                value={form.content_brief_id}
                onChange={handleChange}
              >
                <option value="">-- Select Content Brief --</option>
                {contentBriefs.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Views</label>
              <input
                className="form-input"
                type="number"
                name="views"
                value={form.views}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Likes</label>
              <input
                className="form-input"
                type="number"
                name="likes"
                value={form.likes}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Comments</label>
              <input
                className="form-input"
                type="number"
                name="comments"
                value={form.comments}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Shares</label>
              <input
                className="form-input"
                type="number"
                name="shares"
                value={form.shares}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Conversions</label>
              <input
                className="form-input"
                type="number"
                name="conversions"
                value={form.conversions}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Revenue Generated ($)</label>
              <input
                className="form-input"
                type="number"
                name="revenue_generated"
                value={form.revenue_generated}
                onChange={handleChange}
                step="0.01"
                min="0"
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Recorded At</label>
              <input
                className="form-input"
                type="datetime-local"
                name="recorded_at"
                value={form.recorded_at}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : editMode ? 'Update Metrics' : 'Add Metrics'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/performance')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
