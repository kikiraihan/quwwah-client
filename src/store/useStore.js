import { create } from 'zustand'
import apiClient from '../api/apiClient'

/**
 * API-backed Zustand store.
 * All mutations call the API; local state is a cache.
 */
const useStore = create((set, get) => ({
  students: [],
  attendance: [],
  scores: [],
  categories: [],
  rounds: [],
  loading: false,
  error: null,

  // ─── Fetch all data ────────────────────────────────────────────
  fetchAll: async () => {
    set({ loading: true, error: null })
    try {
      const [studentsRes, attendanceRes, scoresRes, categoriesRes, roundsRes] = await Promise.all([
        apiClient.get('/students'),
        apiClient.get('/attendance'),
        apiClient.get('/scores'),
        apiClient.get('/categories'),
        apiClient.get('/rounds'),
      ])
      set({
        students: studentsRes.data.data ?? [],
        attendance: attendanceRes.data.data ?? [],
        scores: scoresRes.data.data ?? [],
        categories: categoriesRes.data.data ?? [],
        rounds: roundsRes.data.data ?? [],
        loading: false,
      })
    } catch (e) {
      set({ error: e.message, loading: false })
    }
  },

  fetchAttendanceForDate: async (date) => {
    try {
      const res = await apiClient.get('/attendance', { params: { date } })
      set({ attendance: res.data.data ?? [] })
    } catch (e) {
      console.error('Failed to fetch attendance', e)
    }
  },

  fetchScoresForStudent: async (studentId) => {
    try {
      const res = await apiClient.get('/scores', { params: { student_id: studentId } })
      return res.data.data ?? []
    } catch {
      return []
    }
  },

  // ─── Students ─────────────────────────────────────────────────
  addStudent: async (data) => {
    const res = await apiClient.post('/students', data)
    const student = res.data.data
    set(state => ({ students: [...state.students, student] }))
    return student
  },

  deleteStudent: async (id) => {
    await apiClient.delete(`/students/${id}`)
    set(state => ({
      students: state.students.filter(s => s.id !== id),
      attendance: state.attendance.filter(a => a.student_id !== id),
      scores: state.scores.filter(s => s.student_id !== id),
    }))
  },

  // ─── Attendance ────────────────────────────────────────────────
  checkIn: async (studentId, date, status) => {
    const res = await apiClient.post('/attendance', { student_id: studentId, date, status })
    const record = res.data.data
    set(state => {
      const existing = state.attendance.findIndex(
        a => a.student_id === studentId && a.date === date
      )
      if (existing >= 0) {
        const updated = [...state.attendance]
        updated[existing] = record
        return { attendance: updated }
      }
      return { attendance: [...state.attendance, record] }
    })
  },

  // ─── Scores ────────────────────────────────────────────────────
  addScore: async (scoreData) => {
    const res = await apiClient.post('/scores', scoreData)
    const score = res.data.data
    set(state => ({ scores: [...state.scores, score] }))
    return score
  },

  // ─── Computed (client-side, from cached data) ─────────────────
  getStudentScores: (studentId) => {
    return get().scores
      .filter(s => s.student_id === studentId)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
  },

  getTopPerformers: () => {
    const { students, scores } = get()
    return students
      .map(student => {
        const studentScores = scores.filter(s => s.student_id === student.id)
        if (studentScores.length === 0) return null
        const latest = [...studentScores].sort((a, b) => new Date(b.date) - new Date(a.date))[0]
        return { ...student, lastScore: latest.total, lastDate: latest.date }
      })
      .filter(Boolean)
      .sort((a, b) => b.lastScore - a.lastScore)
      .slice(0, 5)
  },

  getWeeklyAttendanceRate: () => {
    const { attendance } = get()
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const recent = attendance.filter(a => new Date(a.date) >= weekAgo)
    const present = recent.filter(a => a.status === 'present').length
    return recent.length > 0 ? Math.round((present / recent.length) * 100) : 0
  },

  getAvgScore: () => {
    const { scores } = get()
    if (scores.length === 0) return 0
    const recent = scores.slice(-10)
    return Math.round(recent.reduce((s, x) => s + x.total, 0) / recent.length)
  },

  getScoreProgression: () => {
    const { scores } = get()
    const sorted = [...scores].sort((a, b) => new Date(a.date) - new Date(b.date))
    const weeks = {}
    sorted.forEach(s => {
      const d = new Date(s.date)
      const weekStart = new Date(d)
      weekStart.setDate(d.getDate() - d.getDay())
      const key = weekStart.toISOString().split('T')[0]
      if (!weeks[key]) weeks[key] = []
      weeks[key].push(s.total)
    })
    const weekKeys = Object.keys(weeks).sort()
    return weekKeys.slice(-6).map((key, i) => ({
      week: `W${i + 1}`,
      avg: Math.round(weeks[key].reduce((a, b) => a + b, 0) / weeks[key].length),
    }))
  },

  getTodayAttendance: (date) => {
    return get().attendance.filter(a => a.date === date)
  },
}))

export default useStore
