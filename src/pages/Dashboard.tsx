import { Link } from 'react-router-dom'
import { Camera, ImagePlus } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { AttendanceTrend } from '@/components/AttendanceTrend'
import { attendanceRate, demoClass, demoSessions, demoStudents } from '@/lib/mock/demo'
import { cn } from 'cn'

const dateFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })
const shortFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const initials = (n: string) => n.split(' ').map(p => p[0]).join('').slice(0, 2)
const mmss = (s: number) => `${Math.floor(s / 60)} min ${s % 60} s`

export default function Dashboard() {
  const last = demoSessions[demoSessions.length - 1]
  const present = new Set(last.presentIds)
  const followUp = demoStudents
    .map(s => ({ ...s, rate: attendanceRate(s.id) }))
    .filter(s => s.rate < 0.75)
    .sort((a, b) => a.rate - b.rate)
  const thinEnrolment = demoStudents.filter(s => s.photos < 3)
  const avgDuration = Math.round(demoSessions.reduce((a, s) => a + s.durationSec, 0) / demoSessions.length)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-10 md:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{dateFmt.format(new Date())}</p>
          <h1 className="mt-1 text-3xl font-semibold md:text-[2.6rem] md:leading-[1.05] [font-stretch:88%]">{demoClass.name}</h1>
        </div>
        <Link to="/take" viewTransition className={cn(buttonVariants({ size: 'lg' }), 'h-11 rounded-full px-5 text-[0.95rem] shadow-sm shadow-primary/25')}>
          <Camera className="size-4.5" /> Take attendance
        </Link>
      </header>

      <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-dashed px-3 py-1 text-xs text-muted-foreground">
        <span className="size-1.5 rounded-full bg-review" aria-hidden="true" />
        Sample data. Real sessions replace it once you take attendance.
      </p>

      {/* Hero: the class as faces — the one orchestrated motion on this page */}
      <section aria-labelledby="last-h" className="mt-8 overflow-hidden rounded-2xl border bg-card">
        <div className="grid gap-8 p-6 md:grid-cols-[1fr_1.15fr] md:p-8">
          <div className="flex flex-col">
            <h2 id="last-h" className="text-sm font-medium text-muted-foreground">Last attendance</h2>
            <p className="mt-2 text-xl font-medium leading-snug">
              {last.subject}, {dateFmt.format(new Date(last.date))} at {timeFmt.format(new Date(last.date))}
            </p>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="text-6xl font-semibold tabular tracking-tight [font-stretch:80%]">{present.size}</span>
              <span className="text-lg text-muted-foreground">of {demoStudents.length} present</span>
            </p>
            <dl className="mt-auto grid grid-cols-2 gap-4 pt-8 text-sm">
              <div>
                <dt className="text-muted-foreground">Faces you confirmed</dt>
                <dd className="mt-0.5 text-base font-medium tabular">{last.reviewed}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Time taken</dt>
                <dd className="mt-0.5 text-base font-medium tabular">{mmss(last.durationSec)}</dd>
              </div>
            </dl>
          </div>

          <ul aria-label="Students in the last session" className="grid grid-cols-5 gap-2.5 self-center sm:gap-3">
            {demoStudents.map((s, i) => {
              const here = present.has(s.id)
              return (
                <li
                  key={s.id}
                  title={`${s.name}: ${here ? 'present' : 'absent'}`}
                  style={{ '--i': i } as React.CSSProperties}
                  className="face-tile"
                >
                  <span
                    className={cn(
                      'grid aspect-square place-items-center rounded-full text-sm font-semibold ring-2 ring-offset-2 ring-offset-card',
                      here ? 'bg-confident/12 text-foreground ring-confident' : 'bg-muted text-muted-foreground ring-absent/70 [--tw-ring-color:color-mix(in_oklch,var(--absent)_70%,transparent)] opacity-70',
                    )}
                  >
                    {initials(s.name)}
                  </span>
                  <span className="sr-only">{s.name}, {here ? 'present' : 'absent'}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 border-t bg-muted/40 px-6 py-3 text-xs text-muted-foreground md:px-8">
          <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full ring-2 ring-confident" /> Present</span>
          <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full ring-2 ring-absent/70 opacity-70" /> Absent</span>
          <span className="ml-auto">Average time per session: {mmss(avgDuration)}</span>
        </div>
      </section>

      <section aria-labelledby="trend-h" className="reveal mt-12">
        <h2 id="trend-h" className="text-lg font-semibold">Attendance, last {demoSessions.length} sessions</h2>
        <p className="mt-1 text-sm text-muted-foreground">Share of the class marked present each session.</p>
        <div className="mt-5">
          <AttendanceTrend
            points={demoSessions.map(s => ({ label: shortFmt.format(new Date(s.date)), sub: s.subject, rate: s.presentIds.length / demoStudents.length }))}
          />
        </div>
      </section>

      <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-10">
        <section aria-labelledby="follow-h" className="reveal">
          <h2 id="follow-h" className="text-lg font-semibold">Below 75% attendance</h2>
          <p className="mt-1 text-sm text-muted-foreground">Students who may lose exam eligibility.</p>
          {followUp.length === 0 ? (
            <p className="mt-5 text-sm">Everyone is above 75%.</p>
          ) : (
            <ul className="mt-4 divide-y">
              {followUp.map(s => (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <span className="grid size-9 place-items-center rounded-full bg-muted text-xs font-semibold">{initials(s.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{s.name}</span>
                    <span className="block text-xs text-muted-foreground">{s.rollNo}</span>
                  </span>
                  <span className="w-24">
                    <span className="block h-1.5 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-absent" style={{ width: `${s.rate * 100}%` }} />
                    </span>
                  </span>
                  <span className="w-11 text-right text-sm font-medium tabular">{Math.round(s.rate * 100)}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="enrol-h" className="reveal">
          <h2 id="enrol-h" className="text-lg font-semibold">Enrolment photos</h2>
          <p className="mt-1 text-sm text-muted-foreground">Three or more photos per student keep recognition reliable.</p>
          <p className="mt-5 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular">{demoStudents.length - thinEnrolment.length}</span>
            <span className="text-sm text-muted-foreground">of {demoStudents.length} students are ready</span>
          </p>
          {thinEnrolment.length > 0 && (
            <ul className="mt-4 divide-y">
              {thinEnrolment.map(s => (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <span className="grid size-9 place-items-center rounded-full bg-review/15 text-xs font-semibold">{initials(s.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{s.name}</span>
                    <span className="block text-xs text-muted-foreground">{s.photos} {s.photos === 1 ? 'photo' : 'photos'}</span>
                  </span>
                  <Link to="/students" viewTransition className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'rounded-full')}>
                    <ImagePlus className="size-3.5" /> Add photos
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="recent-h" className="reveal mt-12">
        <h2 id="recent-h" className="text-lg font-semibold">Recent sessions</h2>
        <ul className="mt-4 divide-y rounded-xl border bg-card">
          {[...demoSessions].reverse().slice(0, 6).map(s => (
            <li key={s.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 sm:grid-cols-[8rem_1fr_auto_auto]">
              <span className="text-sm text-muted-foreground tabular">{shortFmt.format(new Date(s.date))}</span>
              <span className="text-sm font-medium sm:order-none order-first col-span-2 sm:col-span-1">{s.subject}</span>
              <span className="text-sm tabular">{s.presentIds.length}/{demoStudents.length} present</span>
              <span className="hidden text-sm text-muted-foreground tabular sm:block">{mmss(s.durationSec)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
