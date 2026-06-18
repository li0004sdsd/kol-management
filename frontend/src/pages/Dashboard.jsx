import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import client from '../api/client'
import StatCard from '../components/StatCard'

const STATUS_COLORS = {
  draft: '#6b7280',
  assigned: '#3b82f6',
  in_progress: '#f59e0b',
  submitted: '#a855f7',
  approved: '#22c55e',
  rejected: '#ef4444',
}

const STATUS_BADGE = {
  draft: 'badge-gray',
  assigned: 'badge-blue',
  in_progress: 'badge-yellow',
  submitted: 'badge-purple',
  approved: 'badge-green',
  rejected: 'badge-red',
}

export default function Dashboard() {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    client.get('/analytics/overview')
      .then((res) => setOverview(res.data))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
      </div>
    )
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>
  }

  const chartData = overview?.content_by_status
    ? Object.entries(overview.content_by_status).map(([status, count]) => ({
        status,
        count,
      }))
    : []

  const recentContent = overview?.recent_content || []

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stat-cards-grid">
        <StatCard
          title="Total KOLs"
          value={overview?.total_kols ?? 0}
          subtitle="Registered influencers"
          color="#3b82f6"
        />
        <StatCard
          title="Active KOLs"
          value={overview?.active_kols ?? 0}
          subtitle="Currently active"
          color="#22c55e"
        />
        <StatCard
          title="Total Content Briefs"
          value={overview?.total_content ?? 0}
          subtitle="All briefs"
          color="#a855f7"
        />
        <StatCard
          title="Approved Content"
          value={overview?.approved_content ?? 0}
          subtitle="Successfully approved"
          color="#f59e0b"
        />
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Content Briefs by Status</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="status" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={STATUS_COLORS[entry.status] || '#3b82f6'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Content Briefs</span>
            <Link to="/content" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {recentContent.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', color: '#64748b' }}>
                      No content briefs yet
                    </td>
                  </tr>
                ) : (
                  recentContent.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[item.status] || 'badge-gray'}`}>
                          {item.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{item.due_date ? new Date(item.due_date).toLocaleDateString() : '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
