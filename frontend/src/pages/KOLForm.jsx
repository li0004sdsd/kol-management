import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import client from '../api/client'

const PLATFORMS = ['instagram', 'youtube', 'tiktok', 'twitter', 'weibo', 'other']
const CATEGORIES = ['fashion', 'beauty', 'tech', 'food', 'travel', 'fitness', 'gaming', 'lifestyle', 'other']

const defaultForm = {
  name: '',
  platform: 'instagram',
  category: 'lifestyle',
  followers: '',
  engagement_rate: '',
  contact_email: '',
  contact_phone: '',
  notes: '',
}

export default function KOLForm({ editMode }) {
  const [form, setForm] = useState(defaultForm)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(!!editMode)
  const [error, setError] = useState('')
  const { id } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    if (!editMode || !id) return
    client.get(`/kols/${id}`)
      .then((res) => {
        const d = res.data
        setForm({
          name: d.name || '',
          platform: d.platform || 'instagram',
          category: d.category || 'lifestyle',
          followers: d.followers ?? '',
          engagement_rate: d.engagement_rate ?? '',
          contact_email: d.contact_email || '',
          contact_phone: d.contact_phone || '',
          notes: d.notes || '',
        })
      })
      .catch(() => setError('Failed to load KOL data.'))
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
      followers: form.followers !== '' ? parseInt(form.followers, 10) : null,
      engagement_rate: form.engagement_rate !== '' ? parseFloat(form.engagement_rate) : null,
    }
    try {
      if (editMode) {
        await client.put(`/kols/${id}`, payload)
      } else {
        await client.post('/kols', payload)
      }
      navigate('/kols')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save KOL.')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return <div className="spinner-wrap"><div className="spinner" /></div>
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{editMode ? 'Edit KOL' : 'Add KOL'}</h1>
        <button className="btn btn-secondary" onClick={() => navigate('/kols')}>
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      <div className="card" style={{ maxWidth: 760 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Name *</label>
              <input
                className="form-input"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="KOL full name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Platform *</label>
              <select className="form-select" name="platform" value={form.platform} onChange={handleChange}>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Followers</label>
              <input
                className="form-input"
                type="number"
                name="followers"
                value={form.followers}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Engagement Rate (%)</label>
              <input
                className="form-input"
                type="number"
                name="engagement_rate"
                value={form.engagement_rate}
                onChange={handleChange}
                step="0.01"
                min="0"
                max="100"
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Email</label>
              <input
                className="form-input"
                type="email"
                name="contact_email"
                value={form.contact_email}
                onChange={handleChange}
                placeholder="kol@email.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input
                className="form-input"
                type="text"
                name="contact_phone"
                value={form.contact_phone}
                onChange={handleChange}
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea
              className="form-textarea"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Additional notes about this KOL..."
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : editMode ? 'Update KOL' : 'Create KOL'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/kols')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
