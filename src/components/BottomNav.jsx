import { useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
    <path d="M9 21V12h6v9" />
  </svg>
)

const StatsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" />
  </svg>
)

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

const RosterIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <polyline points="20,6 9,17 4,12" />
  </svg>
)

const TargetIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
)

const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16,17 21,12 16,7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)

const TEACHER_NAV = [
  { path: '/', label: 'Home', icon: HomeIcon },
  { path: '/stats', label: 'Stats', icon: StatsIcon },
  { path: null, label: 'Add', icon: PlusIcon, isAdd: true },
  { path: '/roster', label: 'Roster', icon: RosterIcon },
  { path: '/absensi', label: 'Absensi', icon: CheckIcon },
]

const STUDENT_NAV = [
  { path: '/mystats', label: 'My Stats', icon: StatsIcon },
  { path: null, label: 'Keluar', icon: LogoutIcon, isLogout: true },
]

export default function BottomNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showModal, setShowModal] = useState(false)

  // Hide nav on login page or when not logged in
  if (!user || location.pathname === '/login') return null

  const isTeacher = user.role === 'teacher'
  const navItems = isTeacher ? TEACHER_NAV : STUDENT_NAV

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <>
      {/* Quick Action Modal (teacher only) */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-end justify-center"
          onClick={() => setShowModal(false)}
        >
          <div
            className="card w-full max-w-sm mx-4 mb-24 p-6 space-y-3 animate-[slideUp_200ms_ease]"
            onClick={e => e.stopPropagation()}
          >
            <p className="text-text-secondary text-sm font-medium uppercase tracking-wider mb-4">Quick Action</p>
            <button
              onClick={() => { navigate('/scoring'); setShowModal(false) }}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-emerald/10 border border-emerald/20 hover:bg-emerald/20 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-emerald/20 flex items-center justify-center text-emerald">
                <TargetIcon />
              </div>
              <div className="text-left">
                <p className="text-text-primary font-semibold">Input Skor</p>
                <p className="text-text-secondary text-sm">Rekam skor latihan</p>
              </div>
            </button>
            <button
              onClick={() => { navigate('/absensi'); setShowModal(false) }}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-card-dark border border-card-border hover:bg-card-border/30 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-card-border/50 flex items-center justify-center text-text-secondary">
                <CheckIcon />
              </div>
              <div className="text-left">
                <p className="text-text-primary font-semibold">Absensi</p>
                <p className="text-text-secondary text-sm">Catat kehadiran siswa</p>
              </div>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>

      {/* Bottom Nav Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-card-dark/95 backdrop-blur-md border-t border-card-border safe-area-inset-bottom">
        <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon

            if (item.isAdd) {
              return (
                <button
                  key="add"
                  onClick={() => setShowModal(true)}
                  className="relative -top-5 w-14 h-14 rounded-full bg-emerald glow-emerald flex items-center justify-center text-charcoal transition-transform active:scale-90 hover:bg-emerald-dark"
                >
                  <Icon />
                </button>
              )
            }

            if (item.isLogout) {
              return (
                <button
                  key="logout"
                  onClick={handleLogout}
                  className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors text-red-400 hover:text-red-300"
                >
                  <Icon />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </button>
              )
            }

            const isActive = location.pathname === item.path
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors ${isActive ? 'text-emerald' : 'text-text-muted hover:text-text-secondary'
                  }`}
              >
                <Icon />
                <span className="text-[10px] font-medium">{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 w-1 h-1 rounded-full bg-emerald" />
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
