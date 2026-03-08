import { useState, useEffect } from 'react'
import useStore from '../store/useStore'

const AVATAR_COLORS = [
  'bg-emerald/20 text-emerald',
  'bg-blue-500/20 text-blue-400',
  'bg-purple-500/20 text-purple-400',
  'bg-orange-500/20 text-orange-400',
  'bg-pink-500/20 text-pink-400',
  'bg-red-500/20 text-red-400',
]

const CATEGORIES = ['Recurve Open', 'Recurve Junior', 'Compound Open', 'Compound Junior']

function StudentDetailModal({ student, scores, onClose, onDelete, colorClass }) {
  const studentScores = scores
    .filter(s => s.student_id === student.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
  const best = studentScores.length ? Math.max(...studentScores.map(s => s.total)) : 0
  const avg = studentScores.length ? Math.round(studentScores.reduce((a, s) => a + s.total, 0) / studentScores.length) : 0
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center"
      onClick={onClose}>
      <div className="card w-full max-w-sm mx-4 mb-20 max-h-[70vh] overflow-y-auto animate-[slideUp_200ms_ease]"
        onClick={e => e.stopPropagation()}>
        <style>{`@keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center font-black text-lg flex-shrink-0 ${colorClass}`}>
              {student.initials}
            </div>
            <div className="flex-1">
              <p className="text-text-primary font-bold text-lg">{student.name}</p>
              <p className="text-text-secondary text-sm">{student.category}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Sesi', val: studentScores.length },
              { label: 'Best', val: best || '—' },
              { label: 'Avg', val: avg || '—' },
            ].map(item => (
              <div key={item.label} className="bg-card-dark rounded-xl p-3 text-center">
                <p className="text-text-primary font-bold text-lg">{item.val}</p>
                <p className="text-text-muted text-xs">{item.label}</p>
              </div>
            ))}
          </div>
          {studentScores.length === 0 && (
            <p className="text-text-muted text-sm text-center py-4">Belum ada riwayat skor</p>
          )}
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {studentScores.map(s => (
              <div key={s.id} className="flex items-center justify-between bg-card-dark rounded-xl px-3 py-2.5">
                <div>
                  <p className="text-text-primary text-sm font-semibold">{s.round}</p>
                  <p className="text-text-muted text-xs">{s.date}</p>
                </div>
                <p className="text-emerald font-bold">{s.total}/300</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function RosterPage() {
  const { students, scores, fetchAll } = useStore()
  const [showDetail, setShowDetail] = useState(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const filtered = students.filter(s => s.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="page-content px-4 pt-6">
      {showDetail && (
        <StudentDetailModal
          student={showDetail.student}
          scores={scores}
          colorClass={showDetail.colorClass}
          onClose={() => setShowDetail(null)}
        />
      )}

      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Roster</h1>
          <p className="text-text-secondary text-sm mt-0.5">{students.length} siswa terdaftar</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text" placeholder="Cari siswa..."
          value={query} onChange={e => setQuery(e.target.value)}
          className="w-full bg-card border border-card-border rounded-xl pl-10 pr-4 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-emerald/50"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3">
        {filtered.map((s, i) => {
          const colorClass = AVATAR_COLORS[i % AVATAR_COLORS.length]
          const studentScores = scores.filter(sc => sc.student_id === s.id)
          const latest = studentScores.sort((a, b) => new Date(b.date) - new Date(a.date))[0]
          return (
            <button
              key={s.id}
              onClick={() => setShowDetail({ student: s, colorClass })}
              className="card p-4 flex flex-col items-center gap-3 active:scale-[0.97] transition-transform"
            >
              <div className={`w-14 h-14 rounded-full flex items-center justify-center font-black text-lg ${colorClass}`}>
                {s.initials}
              </div>
              <div className="text-center">
                <p className="text-text-primary font-semibold text-sm leading-tight">{s.name}</p>
                <p className="text-text-secondary text-xs mt-0.5">{s.category}</p>
              </div>
              {latest && (
                <div className="bg-card-dark rounded-lg px-3 py-1.5 w-full text-center">
                  <p className="text-emerald font-bold text-sm">{latest.total}/300</p>
                  <p className="text-text-muted text-[10px]">{latest.date}</p>
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
