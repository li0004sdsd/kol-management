import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import client from '../api/client'

const PIE_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4', '#ec4899', '#84cc16']

function roiClass(roi) {
  if (roi >= 100) return 'roi-high'
  if (roi >= 50) return 'roi-mid'
  return 'roi-low'
}

export default function Analytics() {
  const [roi, setRoi] = useState([])
  const [categoryPerf, setCategoryPerf] = useState([])
  const [topPerformers, setTopPerformers] = useState([])
  const [costPerEng, setCostPerEng] = useState([])
  const [kols, setKols] = useState([])
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const errs = {}
    Promise.allSettled([
      client.get('/analytics/roi'),
      client.get('/analytics/category-performance'),
      client.get('/analytics/top-performers'),
      client.get('/analytics/cost-per-engagement'),
      client.get('/kols'),
    ]).then(([roiRes, catRes, topRes, cpeRes, kolsRes]) => {
      if (roiRes.status === 'fulfilled') setRoi(roiRes.value.data)
      else errs.roi = true
      if (catRes.status === 'fulfilled') setCategoryPerf(catRes.value.data)
      else errs.cat = true
      if (topRes.status === 'fulfilled') setTopPerformers(topRes.value.data)
      else errs.top = true
      if (cpeRes.status === 'fulfilled') setCostPerEng(cpeRes.value.data)
      else errs.cpe = true
      if (kolsRes.status === 'fulfilled') setKols(kolsRes.value.data)
      setErrors(errs)
      setLoading(false)
    })
  }, [])

  const platformDist = kols.reduce((acc, kol) => {
    acc[kol.platform] = (acc[kol.platform] || 0) + 1
    return acc
  }, {})

  const pieData = Object.entries(platformDist).map(([name, value]) => ({ name, value }))

  if (loading) {
    return <div className="spinner-wrap"><div className="spinner" /></div>
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
      </div>

      <div className="section">
        <div className="card">
          <div className="card-header">
            <span className="card-title">ROI by KOL</span>
          </div>
          {errors.roi ? (
            <div className="alert alert-error">Failed to load ROI data.</div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>KOL Name</th>
                    <th>Total Budget</th>
                    <th>Total Revenue</th>
                    <th>ROI %</th>
                    <th>Total Views</th>
                    <th>Total Conversions</th>
                  </tr>
                </thead>
                <tbody>
                  {roi.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                        No ROI data available
                      </td>
                    </tr>
                  ) : (
                    roi.map((row, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{row.kol_name}</td>
                        <td>${parseFloat(row.total_budget || 0).toFixed(2)}</td>
                        <td>${parseFloat(row.total_revenue || 0).toFixed(2)}</td>
                        <td>
                          <span className={roiClass(row.roi_percent || 0)}>
                            {parseFloat(row.roi_percent || 0).toFixed(1)}%
                          </span>
                        </td>
                        <td>{(row.total_views || 0).toLocaleString()}</td>
                        <td>{(row.total_conversions || 0).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="charts-grid section">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Category Performance (Total Views)</span>
          </div>
          {errors.cat ? (
            <div className="alert alert-error">Failed to load category data.</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={categoryPerf}
                margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="total_views" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Total Views" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Platform Distribution</span>
          </div>
          {pieData.length === 0 ? (
            <div className="empty-state">No KOL data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="section card chart-full">
        <div className="card-header">
          <span className="card-title">Top Performers by Total Engagement</span>
        </div>
        {errors.top ? (
          <div className="alert alert-error">Failed to load top performers data.</div>
        ) : topPerformers.length === 0 ? (
          <div className="empty-state">No performance data available</div>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={topPerformers.slice(0, 10)}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 100, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="kol_name" type="category" tick={{ fontSize: 12 }} width={96} />
              <Tooltip />
              <Bar dataKey="total_engagement" fill="#22c55e" radius={[0, 4, 4, 0]} name="Total Engagement" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="section card">
        <div className="card-header">
          <span className="card-title">Cost Per Engagement</span>
        </div>
        {errors.cpe ? (
          <div className="alert alert-error">Failed to load cost per engagement data.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>KOL Name</th>
                  <th>Budget</th>
                  <th>Total Engagements</th>
                  <th>Cost Per Engagement</th>
                </tr>
              </thead>
              <tbody>
                {costPerEng.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                      No cost data available
                    </td>
                  </tr>
                ) : (
                  [...costPerEng]
                    .sort((a, b) => (a.cost_per_engagement || 0) - (b.cost_per_engagement || 0))
                    .map((row, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{row.kol_name}</td>
                        <td>${parseFloat(row.budget || 0).toFixed(2)}</td>
                        <td>{(row.total_engagements || 0).toLocaleString()}</td>
                        <td>${parseFloat(row.cost_per_engagement || 0).toFixed(4)}</td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
