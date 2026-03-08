import { useState, useMemo, useEffect } from 'react'
import useStore from '../store/useStore'

const today = new Date().toISOString().split('T')[0]

const STATUS_COLORS = {
  present: { bg: 'bg-emerald/10 border-emerald/30', text: 'text-emerald', label: 'Hadir' },
  izin: { bg: 'bg-yellow-500/10 border-yellow-500/30', text: 'text-yellow-400', label: 'Izin' },
}

const AVATAR_COLORS = [
  'bg-emerald/20 text-emerald',
  'bg-blue-500/20 text-blue-400',
  'bg-purple-500/20 text-purple-400',
  'bg-orange-500/20 text-orange-400',
  'bg-pink-500/20 text-pink-400',
  'bg-red-500/20 text-red-400',
]

function CheckInModal({ student, onClose, onConfirm }) {
  const [status, setStatus] = useState('present')
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center"
      onClick={onClose}>
      <div className="card w-full max-w-sm mx-4 mb-24 p-6 animate-[slideUp_200ms_ease]"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-6">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${AVATAR_COLORS[student.id % AVATAR_COLORS.length]}`}>
            {student.initials}
          </div>
          <div>
            <p className="text-text-primary font-bold">{student.name}</p>
            <p className="text-text-secondary text-sm">{student.category}</p>
          </div>
        </div>

        <p className="text-text-secondary text-sm mb-3">Status Kehadiran</p>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {['present', 'izin'].map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`py-3.5 rounded-xl font-semibold border transition-all ${status === s
                  ? STATUS_COLORS[s].bg + ' ' + STATUS_COLORS[s].text
                  : 'bg-card-dark border-card-border text-text-secondary'
                }`}
            >
              {s === 'present' ? '✓ Hadir' : '● Izin'}
            </button>
          ))}
        </div>

        <button
          onClick={() => { onConfirm(student.id, status); onClose() }}
          className="w-full py-3.5 rounded-xl bg-emerald text-charcoal font-bold glow-emerald active:scale-95 transition-transform"
        >
          Simpan
        </button>
      </div>
    </div>
  )
}

export default function AbsensiPage() {
  const { students, checkIn, getTodayAttendance, fetchAll, attendance, fetchAttendanceForDate } = useStore()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all') // all | present | izin | belum

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  useEffect(() => {
    fetchAttendanceForDate(selectedDate)
  }, [selectedDate, fetchAttendanceForDate])

  const dateAttendance = useMemo(() => getTodayAttendance(selectedDate), [getTodayAttendance, attendance, selectedDate])

  const getStudentStatus = (id) => dateAttendance.find(a => a.student_id === id)?.status || null

  const handleConfirm = async (studentId, status) => {
    await checkIn(studentId, selectedDate, status)
  }

  const filtered = students.filter(s => {
    const status = getStudentStatus(s.id)
    const matchesQuery = s.name.toLowerCase().includes(query.toLowerCase())
    if (filter === 'present') return matchesQuery && status === 'present'
    if (filter === 'izin') return matchesQuery && status === 'izin'
    if (filter === 'belum') return matchesQuery && !status
    return matchesQuery
  })

  const presentCount = dateAttendance.filter(a => a.status === 'present').length
  const izinCount = dateAttendance.filter(a => a.status === 'izin').length
  const belumCount = Math.max(0, students.length - dateAttendance.length)

  return (
    <div className="page-content px-4 pt-6">
      {selected && (
        <CheckInModal
          student={selected}
          onClose={() => setSelected(null)}
          onConfirm={handleConfirm}
        />
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>

      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Absensi</h1>
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-emerald text-sm font-semibold mt-1 focus:outline-none border-b border-emerald/30 pb-0.5"
          />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        {[
          { label: 'Hadir', count: presentCount, color: 'text-emerald' },
          { label: 'Izin', count: izinCount, color: 'text-yellow-400' },
          { label: 'Belum', count: belumCount, color: 'text-text-secondary' },
        ].map(item => (
          <div key={item.label} className="card p-3 text-center">
            <p className={`text-2xl font-black ${item.color}`}>{item.count}</p>
            <p className="text-text-secondary text-xs mt-0.5">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Cari nama siswa..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-full bg-card border border-card-border rounded-xl pl-10 pr-4 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-emerald/50 transition-colors"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {[
          { key: 'all', label: 'Semua' },
          { key: 'belum', label: 'Belum' },
          { key: 'present', label: 'Hadir' },
          { key: 'izin', label: 'Izin' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filter === tab.key
                ? 'bg-emerald text-charcoal'
                : 'bg-card border border-card-border text-text-secondary'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Student List */}
      <div className="space-y-2">
        {filtered.map((student, idx) => {
          const status = getStudentStatus(student.id)
          return (
            <button
              key={student.id}
              onClick={() => setSelected(student)}
              className="w-full card p-3.5 flex items-center gap-3 active:scale-[0.98] transition-transform text-left"
            >
              <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${AVATAR_COLORS[idx % AVATAR_COLORS.length]}`}>
                {student.initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-text-primary font-semibold text-sm truncate">{student.name}</p>
                <p className="text-text-secondary text-xs truncate">{student.category}</p>
              </div>
              {status ? (
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${STATUS_COLORS[status].bg} ${STATUS_COLORS[status].text}`}>
                  {STATUS_COLORS[status].label}
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-card-dark border border-card-border text-text-muted">
                  Tap →
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
