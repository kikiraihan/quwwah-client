import { useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts'
import useStore from '../store/useStore'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 11) return 'Morning'
  if (h < 15) return 'Afternoon'
  return 'Evening'
}

function AttendanceRing({ pct }) {
  const r = 28, c = 2 * Math.PI * r
  const dash = (pct / 100) * c
  return (
    <svg width="72" height="72" className="-rotate-90">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#252d3d" strokeWidth="6" />
      <circle
        cx="36" cy="36" r={r} fill="none"
        stroke="#10B981" strokeWidth="6"
        strokeDasharray={`${dash} ${c}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
    </svg>
  )
}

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

function medalColor(rank) {
  if (rank === 1) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  if (rank === 2) return 'bg-gray-400/20 text-gray-300 border-gray-400/30'
  return 'bg-amber-700/20 text-amber-600 border-amber-700/30'
}

const AVATAR_COLORS = [
  'bg-emerald/20 text-emerald',
  'bg-blue-500/20 text-blue-400',
  'bg-purple-500/20 text-purple-400',
  'bg-orange-500/20 text-orange-400',
  'bg-pink-500/20 text-pink-400',
]

export default function DashboardPage() {
  const navigate = useNavigate()
  const { getTopPerformers, getWeeklyAttendanceRate, getAvgScore, getScoreProgression, fetchAll, loading } = useStore()

  useEffect(() => { fetchAll() }, [])

  const topPerformers = useMemo(() => getTopPerformers(), [loading])
  const attendanceRate = useMemo(() => getWeeklyAttendanceRate(), [loading])
  const avgScore = useMemo(() => getAvgScore(), [loading])
  const chartData = useMemo(() => getScoreProgression(), [loading])

  return (
    <div className="page-content px-4 pt-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          {getGreeting()}, Coach 👋
        </h1>
        <p className="text-text-secondary text-sm mt-1">Sabtu, 7 Maret 2026</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {/* Attendance Card */}
        <div className="card p-4 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-emerald" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
            <span className="text-text-secondary text-xs font-semibold uppercase tracking-wider">Attendance</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-black text-text-primary">{attendanceRate}%</p>
              <p className="text-emerald text-xs font-semibold mt-0.5">+2.4% vs last week</p>
            </div>
            <AttendanceRing pct={attendanceRate} />
          </div>
        </div>

        {/* Avg Score Card */}
        <div className="card p-4 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-emerald" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="4" />
              <line x1="12" y1="2" x2="12" y2="4" />
            </svg>
            <span className="text-text-secondary text-xs font-semibold uppercase tracking-wider">Avg Score</span>
          </div>
          <div>
            <p className="text-3xl font-black text-text-primary">{avgScore}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <svg className="w-3 h-3 text-emerald" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                <polyline points="18,15 12,9 6,15" />
              </svg>
              <p className="text-emerald text-xs font-semibold">+12 pts improvement</p>
            </div>
            <div className="mt-2 h-1 rounded-full bg-card-border overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald"
                style={{ width: `${Math.min((avgScore / 300) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Score Progression Chart */}
      <div className="card p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-text-primary font-bold">Score Progression</p>
            <p className="text-text-secondary text-xs">Average per sesi (30 hari)</p>
          </div>
          <span className="text-emerald text-xs font-semibold bg-emerald/10 px-2.5 py-1 rounded-full border border-emerald/20">
            Monthly
          </span>
        </div>
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -30, bottom: 0 }}>
            <defs>
              <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="week" tick={{ fill: '#6B7280', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="avg"
              stroke="#10B981"
              strokeWidth={2.5}
              fill="url(#emeraldGrad)"
              dot={false}
              activeDot={{ r: 5, fill: '#10B981', stroke: '#0f1117', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Top Performers */}
      <div className="card p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <p className="text-text-primary font-bold">Top Performers</p>
          <button
            onClick={() => navigate('/roster')}
            className="text-emerald text-xs font-semibold"
          >
            View All →
          </button>
        </div>
        <div className="space-y-3">
          {topPerformers.map((s, i) => (
            <div key={s.id} className="flex items-center gap-3">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                  {s.initials}
                </div>
                <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-black ${medalColor(i + 1)}`}>
                  {i + 1}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-text-primary font-semibold text-sm truncate">{s.name}</p>
                <p className="text-text-secondary text-xs truncate">{s.category}</p>
              </div>
              <div className="text-right">
                <p className="text-emerald font-bold text-sm">{s.lastScore}/300</p>
                <p className="text-text-muted text-xs">Last session</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Score Button */}
      <button
        onClick={() => navigate('/scoring')}
        className="w-full py-4 rounded-2xl bg-emerald text-charcoal font-bold text-base mb-2 glow-emerald active:scale-98 transition-transform"
      >
        ⬤ Input Skor Sekarang
      </button>
    </div>
  )
}
