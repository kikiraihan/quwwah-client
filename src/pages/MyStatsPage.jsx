import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../context/AuthContext'
import apiClient from '../api/apiClient'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-card-border rounded-lg px-3 py-2">
        <p className="text-text-secondary text-xs">{label}</p>
        <p className="text-emerald font-bold">{payload[0].value}</p>
      </div>
    )
  }
  return null
}

export default function MyStatsPage() {
  const { user } = useAuth()
  const [scores, setScores] = useState([])
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [student, setStudent] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const [scoresRes, attendanceRes, studentsRes] = await Promise.all([
          apiClient.get('/scores'),
          apiClient.get('/attendance'),
          apiClient.get('/students'),
        ])
        setScores(scoresRes.data.data || [])
        setAttendance(attendanceRes.data.data || [])
        const students = studentsRes.data.data || []
        setStudent(students[0] || null)
      } catch (e) {
        console.error('Failed to load stats', e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Build weekly score progression chart data
  const progression = (() => {
    const sorted = [...scores].sort((a, b) => new Date(a.date) - new Date(b.date))
    const weeks = {}
    sorted.forEach(s => {
      const d = new Date(s.date)
      const dayOfWeek = d.getDay()
      const diff = d.getDate() - dayOfWeek
      const weekStart = new Date(d.setDate(diff)).toISOString().split('T')[0]
      if (!weeks[weekStart]) weeks[weekStart] = []
      weeks[weekStart].push(s.total)
    })
    const keys = Object.keys(weeks).sort().slice(-8)
    return keys.map((k, i) => ({
      week: `W${i + 1}`,
      avg: Math.round(weeks[k].reduce((a, b) => a + b, 0) / weeks[k].length),
    }))
  })()

  const bestScore = scores.length ? Math.max(...scores.map(s => s.total)) : 0
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b.total, 0) / scores.length) : 0
  const presentCount = attendance.filter(a => a.status === 'present').length
  const attendanceRate = attendance.length ? Math.round((presentCount / attendance.length) * 100) : 0

  if (loading) {
    return (
      <div className="page-content flex items-center justify-center">
        <div className="text-emerald text-lg animate-pulse">Loading...</div>
      </div>
    )
  }

  return (
    <div className="page-content px-4 pt-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          Hi, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          {user?.role === 'parent' ? `Statistik latihan ${student?.name}` : 'Hasil latihan kamu'}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card p-3 text-center">
          <p className="text-emerald font-black text-2xl">{bestScore}</p>
          <p className="text-text-secondary text-xs mt-0.5">Best</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-emerald font-black text-2xl">{avgScore}</p>
          <p className="text-text-secondary text-xs mt-0.5">Avg</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-emerald font-black text-2xl">{attendanceRate}%</p>
          <p className="text-text-secondary text-xs mt-0.5">Hadir</p>
        </div>
      </div>

      {/* Score Trend */}
      {progression.length > 0 && (
        <div className="card p-4 mb-6">
          <p className="text-text-primary font-bold mb-4">Tren Skor</p>
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={progression} margin={{ top: 5, right: 0, left: -30, bottom: 0 }}>
              <XAxis dataKey="week" tick={{ fill: '#6B7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone" dataKey="avg"
                stroke="#10B981" strokeWidth={2.5}
                dot={{ r: 3, fill: '#10B981' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Session History */}
      <div className="card p-4 mb-4">
        <p className="text-text-primary font-bold mb-3">Riwayat Sesi</p>
        {scores.length === 0 ? (
          <p className="text-text-secondary text-sm text-center py-4">Belum ada skor</p>
        ) : (
          <div className="space-y-2">
            {[...scores].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10).map(s => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-card-border last:border-0">
                <div>
                  <p className="text-text-primary text-sm font-semibold">{s.round}</p>
                  <p className="text-text-secondary text-xs">{new Date(s.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</p>
                </div>
                <span className="text-emerald font-bold">{s.total}/300</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Attendance History */}
      <div className="card p-4 mb-4">
        <p className="text-text-primary font-bold mb-3">Riwayat Kehadiran</p>
        {attendance.length === 0 ? (
          <p className="text-text-secondary text-sm text-center py-4">Belum ada data kehadiran</p>
        ) : (
          <div className="space-y-2">
            {[...attendance].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10).map(a => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-card-border last:border-0">
                <p className="text-text-primary text-sm">
                  {new Date(a.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                </p>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${a.status === 'present'
                    ? 'bg-emerald/10 text-emerald border border-emerald/20'
                    : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  }`}>
                  {a.status === 'present' ? 'Hadir' : 'Izin'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
