import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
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

function ArrowBubble({ value, index }) {
  const filled = value !== undefined
  const isX = value === 'X'
  const isM = value === 'M'
  return (
    <div className={`flex flex-col items-center gap-1`}>
      <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center text-xl font-black transition-all duration-200 ${filled
          ? isX
            ? 'bg-emerald border-emerald text-charcoal scale-110'
            : isM
              ? 'bg-card-border border-card-border text-text-muted'
              : 'bg-card border-emerald/50 text-text-primary'
          : 'bg-card-dark border-dashed border-card-border'
        }`}>
        {filled ? value : '?'}
      </div>
      <span className="text-text-muted text-[10px]">
        {filled ? (isX ? 'INNER X' : isM ? 'MISS' : `Arrow ${index + 1}`) : `Arrow ${index + 1}`}
      </span>
    </div>
  )
}

function KeypadButton({ label, variant = 'default', onClick }) {
  const base = 'keypad-btn h-16 rounded-2xl flex items-center justify-center text-xl font-bold transition-all active:scale-90 select-none'
  const variants = {
    default: 'bg-card border border-card-border text-text-primary active:bg-card-border',
    miss: 'bg-card-dark border border-card-border text-text-secondary',
    x: 'bg-emerald text-charcoal glow-emerald',
    delete: 'bg-red-del border-0 text-red-300',
    submit: 'bg-emerald text-charcoal glow-emerald col-span-2',
  }
  return (
    <button className={`${base} ${variants[variant]}`} onClick={onClick}>
      {label === 'DEL'
        ? <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" /><line x1="18" y1="9" x2="12" y2="15" /><line x1="12" y1="9" x2="18" y2="15" /></svg>
        : label === 'SUBMIT'
          ? <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}><polyline points="20,6 9,17 4,12" /></svg>
          : label
      }
    </button>
  )
}

// STEP 1 — Choose student
function StepStudent({ students, scores, selectedDate, onSelect }) {
  const [query, setQuery] = useState('')
  
  const filtered = students.filter(s => s.name.toLowerCase().includes(query.toLowerCase()))
  
  const hasScoredOnDate = (studentId) => {
    return (scores || []).some(s => s.student_id === studentId && s.date === selectedDate)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold text-text-primary">Pilih Siswa</h2>
        <p className="text-text-secondary text-sm mt-1">Siapa yang akan direkam skornya?</p>
      </div>
      <div className="relative">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text" placeholder="Cari nama siswa..."
          value={query} onChange={e => setQuery(e.target.value)}
          className="w-full bg-card border border-card-border rounded-xl pl-10 pr-4 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-emerald/50"
        />
      </div>
      <div className="space-y-2">
        {filtered.map((s, i) => {
          const done = hasScoredOnDate(s.id)
          return (
            <button 
              key={s.id} 
              disabled={done}
              onClick={() => onSelect(s)}
              className={`w-full card p-3.5 flex items-center gap-3 transition-all ${done ? 'opacity-60 grayscale' : 'active:scale-[0.98]'}`}
            >
              <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                {s.initials}
              </div>
              <div className="flex-1 text-left">
                <p className="text-text-primary font-semibold text-sm">{s.name}</p>
                <p className="text-text-secondary text-xs">{s.category}</p>
              </div>
              {done ? (
                <span className="text-[10px] font-bold bg-emerald/10 text-emerald px-2 py-1 rounded-md border border-emerald/20 uppercase tracking-tight">Selesai</span>
              ) : (
                <svg className="w-5 h-5 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <polyline points="9,18 15,12 9,6" />
                </svg>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// STEP 2 — Choose round
function StepRound({ student, rounds, onSelect, onBack }) {
  return (
    <div className="flex flex-col gap-4">
      <button onClick={onBack} className="flex items-center gap-2 text-text-secondary text-sm">
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="15,18 9,12 15,6" /></svg>
        Kembali
      </button>
      <div>
        <h2 className="text-xl font-bold text-text-primary">Pilih Ronde</h2>
        <p className="text-text-secondary text-sm mt-1">Untuk {student.name}</p>
      </div>
      <div className="space-y-3">
        {rounds.map(r => (
          <button key={r.id} onClick={() => onSelect(r)}
            className="w-full card p-4 flex items-center justify-between active:scale-[0.98] transition-transform">
            <div className="text-left">
              <p className="text-text-primary font-bold">{r.name}</p>
              <p className="text-text-secondary text-sm">{r.distance} · {r.sets} set · {r.arrows} anak panah/set</p>
            </div>
            <svg className="w-5 h-5 text-emerald" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="9,18 15,12 9,6" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  )
}

// STEP 3 — Scoring keypad
function StepScoring({ student, round, selectedDate, onFinish, onBack }) {
  const [currentSet, setCurrentSet] = useState(1)
  const [currentArrows, setCurrentArrows] = useState([])
  const [completedSets, setCompletedSets] = useState([])
  const [done, setDone] = useState(null) // store final score data here

  const totalScore = completedSets.reduce((sum, s) =>
    sum + s.reduce((a, v) => a + arrowValue(v), 0), 0)

  const totalArrows = completedSets.reduce((a, s) => a + s.length, 0)
  const runningAvg = totalArrows > 0 ? (totalScore / totalArrows).toFixed(2) : '—'

  const handleKey = useCallback((val) => {
    if (val === 'DEL') {
      setCurrentArrows(prev => prev.slice(0, -1))
      return
    }
    if (val === 'SUBMIT') {
      if (currentArrows.length < round.arrows) return
      const newSets = [...completedSets, currentArrows]
      setCompletedSets(newSets)
      if (currentSet >= round.sets) {
        const finalTotal = newSets.reduce((sum, s) => sum + s.reduce((a, v) => a + arrowValue(v), 0), 0)
        const scoreData = { student_id: student.id, date: selectedDate, round: round.name, sets: newSets, total: finalTotal }
        setDone(scoreData)
        onFinish(scoreData)
      } else {
        setCurrentSet(s => s + 1)
        setCurrentArrows([])
      }
      return
    }
    if (currentArrows.length < round.arrows) {
      setCurrentArrows(prev => [...prev, val])
    }
  }, [currentArrows, completedSets, currentSet, round, student, selectedDate, onFinish])

  const setTotal = currentArrows.reduce((a, v) => a + arrowValue(v), 0)

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-12">
        <div className="w-20 h-20 rounded-full bg-emerald/20 border-2 border-emerald flex items-center justify-center glow-emerald">
          <svg className="w-10 h-10 text-emerald" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <polyline points="20,6 9,17 4,12" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-text-primary font-black text-2xl">{done.total}/{round.sets * round.arrows * 10}</p>
          <p className="text-text-secondary mt-1">Skor {student.name} tersimpan!</p>
        </div>
        <button onClick={onBack}
          className="px-8 py-3 rounded-xl bg-emerald text-charcoal font-bold glow-emerald active:scale-95 transition-transform">
          Selesai
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <button onClick={onBack} className="flex items-center gap-1 text-text-secondary text-sm mb-1">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="15,18 9,12 15,6" /></svg>
            {student.name}
          </button>
          <h2 className="text-base font-bold text-text-primary">{round.name}</h2>
        </div>
        <div className="text-right">
          <span className="text-text-secondary text-xs">Set {currentSet} / {round.sets}</span>
        </div>
      </div>

      {/* Live Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-3">
          <p className="text-text-secondary text-xs uppercase tracking-wider mb-1">Total Skor</p>
          <p className="text-3xl font-black text-text-primary">{totalScore}
            <span className="text-emerald text-base ml-2 font-bold">+{setTotal}</span>
          </p>
        </div>
        <div className="card p-3">
          <p className="text-text-secondary text-xs uppercase tracking-wider mb-1">Running Avg</p>
          <p className="text-3xl font-black text-text-primary">{runningAvg}</p>
        </div>
      </div>

      {/* Set Progress */}
      <div className="card p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-secondary text-sm">Set {currentSet} of {round.sets}</span>
          <span className="text-emerald font-bold">{setTotal} SET TOTAL</span>
        </div>
        <div className="h-1.5 rounded-full bg-card-border overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald transition-all duration-300"
            style={{ width: `${(currentArrows.length / round.arrows) * 100}%` }}
          />
        </div>
      </div>

      {/* Arrow Bubbles */}
      <div className="flex justify-center gap-3 flex-wrap">
        {Array.from({ length: round.arrows }).map((_, i) => (
          <ArrowBubble key={i} value={currentArrows[i]} index={i} />
        ))}
      </div>

      {/* Recent Sets */}
      {completedSets.length > 0 && (
        <div className="card p-3">
          <p className="text-text-secondary text-xs uppercase tracking-wider mb-2">Recent Sets</p>
          <div className="flex gap-4 overflow-x-auto">
            {completedSets.map((s, i) => (
              <div key={i} className="flex-shrink-0 text-center min-w-[60px]">
                <p className="text-text-muted text-xs">Set {i + 1}</p>
                <p className="text-text-primary font-bold">{s.reduce((a, v) => a + arrowValue(v), 0)}</p>
                <p className="text-text-muted text-[10px]">{s.join('·')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Keypad */}
      <div className="grid grid-cols-4 gap-2">
        {[1, 2, 3].map(n => <KeypadButton key={n} label={String(n)} onClick={() => handleKey(n)} />)}
        <KeypadButton label="DEL" variant="delete" onClick={() => handleKey('DEL')} />
        {[4, 5, 6].map(n => <KeypadButton key={n} label={String(n)} onClick={() => handleKey(n)} />)}
        <KeypadButton label="M" variant="miss" onClick={() => handleKey('M')} />
        {[7, 8, 9].map(n => <KeypadButton key={n} label={String(n)} onClick={() => handleKey(n)} />)}
        <KeypadButton label="X" variant="x" onClick={() => handleKey('X')} />
        <KeypadButton label="10" onClick={() => handleKey(10)} />
        <KeypadButton
          label="SUBMIT"
          variant={currentArrows.length === round.arrows ? 'submit' : 'miss'}
          onClick={() => handleKey('SUBMIT')}
        />
      </div>
    </div>
  )
}

export default function ScoringPage() {
  const navigate = useNavigate()
  const { students, rounds, scores, addScore, fetchAll } = useStore()
  const [step, setStep] = useState(1)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [selectedRound, setSelectedRound] = useState(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const handleFinish = async (scoreData) => {
    try {
      await addScore(scoreData)
    } catch (e) {
      console.error('Failed to save score:', e)
      alert('Gagal menyimpan skor. Silakan coba lagi.')
    }
  }

  return (
    <div className="page-content px-4 pt-6">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Input Skor</h1>
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-emerald text-sm font-semibold mt-1 focus:outline-none border-b border-emerald/30 pb-0.5"
          />
        </div>
      </div>

      {step === 1 && (
        <StepStudent
          students={students}
          scores={scores}
          selectedDate={selectedDate}
          onSelect={s => { setSelectedStudent(s); setStep(2) }}
        />
      )}
      {step === 2 && (
        <StepRound
          student={selectedStudent}
          rounds={rounds}
          onSelect={r => { setSelectedRound(r); setStep(3) }}
          onBack={() => setStep(1)}
        />
      )}
      {step === 3 && (
        <StepScoring
          student={selectedStudent}
          round={selectedRound}
          selectedDate={selectedDate}
          onFinish={handleFinish}
          onBack={() => { setStep(1); setSelectedStudent(null); setSelectedRound(null) }}
        />
      )}
    </div>
  )
}
