// Sample data for the dashboard until real sessions exist. Fictional names, deterministic values.
// The UI labels anything from here as "Sample data" — never present these numbers as measured.

export type DemoStudent = { id: string; rollNo: string; name: string; photos: number }
export type DemoSession = {
  id: string
  subject: string
  date: string // ISO
  presentIds: string[]
  reviewed: number // faces the teacher confirmed
  durationSec: number // upload → finalize
}

const NAMES = [
  'Aarav Shetty', 'Diya Kulkarni', 'Ishaan Patil', 'Ananya Hegde', 'Rohan Desai',
  'Sneha Joshi', 'Kiran Naik', 'Meera Kamath', 'Varun Rao', 'Pooja Bhat',
  'Nikhil Gowda', 'Riya Pai', 'Siddharth Jain', 'Kavya Shenoy', 'Arjun Mehta',
  'Tanvi Kulkarni', 'Pranav Iyer', 'Shreya Nair', 'Omkar Kadam', 'Lavanya Reddy',
]

export const demoClass = { name: 'BCA 5th Sem — A' }

export const demoStudents: DemoStudent[] = NAMES.map((name, i) => ({
  id: `s${i + 1}`,
  rollNo: `BCA5A${String(i + 1).padStart(2, '0')}`,
  name,
  photos: [4, 5, 3, 4, 2, 5, 4, 3, 4, 5, 1, 4, 3, 5, 4, 3, 4, 5, 2, 4][i],
}))

// Tiny deterministic PRNG so the sample looks the same on every load.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

const SUBJECTS = ['Data Structures', 'DBMS', 'Operating Systems', 'Web Technologies']
const propensity = demoStudents.map((_, i) => [0.97, 0.92, 0.95, 0.9, 0.62, 0.96, 0.88, 0.93, 0.7, 0.98, 0.94, 0.91, 0.66, 0.95, 0.9, 0.97, 0.85, 0.93, 0.74, 0.96][i])

function weekdaysBack(fromIso: string, n: number): string[] {
  const out: string[] = []
  const d = new Date(fromIso)
  while (out.length < n) {
    d.setDate(d.getDate() - 1)
    const day = d.getDay()
    if (day !== 0 && day !== 6) out.push(new Date(d).toISOString())
  }
  return out.reverse()
}

const rand = rng(42)
export const demoSessions: DemoSession[] = weekdaysBack('2026-10-18T10:00:00+05:30', 14).map((date, i) => {
  const presentIds = demoStudents.filter((_, j) => rand() < propensity[j]).map(s => s.id)
  return {
    id: `sess${i + 1}`,
    subject: SUBJECTS[i % SUBJECTS.length],
    date,
    presentIds,
    reviewed: 2 + Math.floor(rand() * 6),
    durationSec: 84 + Math.floor(rand() * 50),
  }
})

export function attendanceRate(studentId: string, sessions = demoSessions) {
  return sessions.filter(s => s.presentIds.includes(studentId)).length / sessions.length
}
