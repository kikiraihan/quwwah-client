import { useState, useMemo, useEffect } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import useStore from '../store/useStore'

const AVATAR_COLORS = [
  'bg-emerald/20 text-emerald',
  'bg-blue-500/20 text-blue-400',
  'bg-purple-500/20 text-purple-400',
  'bg-orange-500/20 text-orange-400',
  'bg-pink-500/20 text-pink-400',
  'bg-red-500/20 text-red-400',
]

function arrowValue(v) {
  if (v === 'X') return 10
  if (v === 'M') return 0
  return Number(v)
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

export default function StatsPage() {
  const { students, scores, fetchAll } = useStore()
  const [selectedId, setSelectedId] = useState(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (students.length === 0) {
      fetchAll()
    }
  }, [students.length, fetchAll])

  useEffect(() => {
    if (students.length > 0 && !selectedId) {
      setSelectedId(students[0].id)
    }
  }, [students, selectedId])

  const student = students.find(s => s.id === selectedId)
  const studentIdx = students.findIndex(s => s.id === selectedId)
  const colorClass = studentIdx >= 0 ? AVATAR_COLORS[studentIdx % AVATAR_COLORS.length] : AVATAR_COLORS[0]

  const studentScores = useMemo(() => {
    if (!selectedId) return []
    return (scores || [])
      .filter(s => s.student_id === selectedId)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
  }, [selectedId, scores])

  const chartData = useMemo(() => studentScores.map((s, i) => ({
    session: `Sesi ${i + 1}`,
    total: s.total,
    date: s.date,
  })), [studentScores])

  const best = studentScores.length ? Math.max(...studentScores.map(s => s.total)) : 0
  const avg = studentScores.length ? Math.round(studentScores.reduce((a, s) => a + s.total, 0) / studentScores.length) : 0
  const latest = studentScores.length ? studentScores[studentScores.length - 1].total : 0
  const trend = studentScores.length > 1 ? latest - studentScores[studentScores.length - 2].total : 0

  return (
    <div className="page-content px-4 pt-6">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-text-primary">Statistik</h1>
        <p className="text-text-secondary text-sm mt-0.5">Tren skor per siswa</p>
      </div>

      {/* Student Selector */}
      <div className="relative mb-5">
        <button
          onClick={() => setOpen(o => !o)}
          className="w-full card p-3.5 flex items-center gap-3"
        >
          {student && (
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${colorClass}`}>
              {student.initials}
            </div>
          )}
          <div className="flex-1 text-left">
            <p className="text-text-primary font-semibold">{student?.name ?? 'Pilih siswa'}</p>
            <p className="text-text-secondary text-xs">{student?.category}</p>
          </div>
          <svg className={`w-5 h-5 text-text-muted transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <polyline points="6,9 12,15 18,9" />
          </svg>
        </button>
        {open && (
          <div className="absolute top-full left-0 right-0 mt-1 card z-50 shadow-xl overflow-y-auto max-h-60">
            {students.length === 0 ? (
              <div className="p-4 text-center text-text-muted text-sm italic">Belum ada siswa</div>
            ) : (
              students.map((s, i) => (
                <button key={s.id} onClick={() => { setSelectedId(s.id); setOpen(false) }}
                  className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${s.id === selectedId ? 'bg-emerald/10' : 'hover:bg-card-dark'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                    {s.initials}
                  </div>
                  <span className={`font-medium text-sm ${s.id === selectedId ? 'text-emerald' : 'text-text-primary'}`}>{s.name}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {!student ? (
        <div className="h-60 flex items-center justify-center card">
          <p className="text-text-muted italic">Pilih siswa untuk melihat statistik</p>
        </div>
      ) : (
        <>
          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2 mb-5">
            {[
              { label: 'Best', val: best || '—', color: 'text-emerald' },
              { label: 'Avg', val: avg || '—', color: 'text-text-primary' },
              { label: 'Tren', val: trend !== 0 ? (trend > 0 ? `+${trend}` : String(trend)) : '—', color: trend > 0 ? 'text-emerald' : trend < 0 ? 'text-red-400' : 'text-text-secondary' },
            ].map(item => (
              <div key={item.label} className="card p-3 text-center">
                <p className={`text-2xl font-black ${item.color}`}>{item.val}</p>
                <p className="text-text-muted text-xs mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>

          {/* Line Chart */}
          <div className="card p-4 mb-5">
            <p className="text-text-primary font-bold mb-1">Tren Skor</p>
            <p className="text-text-secondary text-xs mb-4">{studentScores.length} sesi terakhir</p>
            {chartData.length > 0 ? (
              <div className="h-[160px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 0, left: -30, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" vertical={false} />
                    <XAxis dataKey="session" tick={{ fill: '#6B7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#6B7280', fontSize: 10 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone" dataKey="total"
                      stroke="#10B981" strokeWidth={2.5}
                      dot={{ fill: '#10B981', r: 4 }}
                      activeDot={{ r: 6, fill: '#10B981', stroke: '#0f1117', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center">
                <p className="text-text-muted">Belum ada data skor</p>
              </div>
            )}
          </div>

          {/* Score History Table */}
          <div className="card overflow-hidden mb-4">
            <div className="px-4 py-3 border-b border-card-border">
              <p className="text-text-primary font-bold">Riwayat Skor</p>
            </div>
            {studentScores.length === 0 ? (
              <div className="p-6 text-center text-text-muted text-sm">Belum ada sesi tercatat</div>
            ) : (
              [...studentScores].reverse().map((s, i) => {
                const setTotals = s.sets?.map(set =>
                  set.reduce((a, v) => a + arrowValue(v), 0)
                ) ?? []
                return (
                  <div key={s.id} className={`px-4 py-3 ${i > 0 ? 'border-t border-card-border' : ''}`}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div>
                        <p className="text-text-primary font-semibold text-sm">{s.round}</p>
                        <p className="text-text-muted text-xs">{s.date}</p>
                      </div>
                      <p className="text-emerald font-black text-lg">{s.total}/300</p>
                    </div>
                    {setTotals.length > 0 && (
                      <div className="flex gap-2 flex-wrap mt-1">
                        {setTotals.map((t, j) => (
                          <span key={j} className="bg-card-dark text-text-secondary text-xs px-2 py-0.5 rounded-md">
                            S{j + 1}: {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </>
      )}
    </div>
  )
}
