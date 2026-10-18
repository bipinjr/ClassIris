import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'

export type TrendPoint = { label: string; sub: string; rate: number } // rate 0..1

const H = 220
const PAD = { top: 16, right: 16, bottom: 28, left: 40 }
const pct = (r: number) => `${Math.round(r * 100)}%`

/**
 * Single-series attendance line (dataviz: 2px line, recessive grid, hover crosshair + tooltip,
 * >=8px marker, title names the series so no legend). Series colour validated: light #4B3BC4, dark #8A76EC.
 */
export function AttendanceTrend({ points, threshold = 0.75 }: { points: TrendPoint[]; threshold?: number }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(640)
  const [hover, setHover] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    setW(Math.max(280, el.getBoundingClientRect().width)) // before first paint — no 640px flash on phones
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const iw = w - PAD.left - PAD.right
  const ih = H - PAD.top - PAD.bottom
  const yMin = 0.5 // attendance rarely drops below half; a 0 baseline would flatten the story
  const x = (i: number) => PAD.left + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw)
  const y = (r: number) => PAD.top + (1 - (r - yMin) / (1 - yMin)) * ih
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.rate).toFixed(1)}`).join('')
  const area = `${line}L${x(points.length - 1)},${PAD.top + ih}L${x(0)},${PAD.top + ih}Z`
  const ticks = [0.5, 0.75, 1]

  function onMove(e: PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const rel = (e.clientX - box.left) / box.width
    setHover(Math.round(rel * (points.length - 1)))
  }

  const hp = hover != null ? points[hover] : null

  return (
    <figure className="grid min-w-0 gap-3">
      <div ref={wrap} className="relative min-w-0">
        <svg width={w} height={H} role="img" aria-label={`Attendance rate across the last ${points.length} sessions`} className="block overflow-visible text-[11px]">
          <defs>
            <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--series)" stopOpacity=".16" />
              <stop offset="1" stopColor="var(--series)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map(t => (
            <g key={t}>
              <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} className="stroke-border" strokeDasharray={t === threshold ? '4 4' : undefined} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground tabular">{pct(t)}</text>
            </g>
          ))}
          <text x={w - PAD.right} y={y(threshold) - 6} textAnchor="end" className="fill-muted-foreground">75% requirement</text>

          <path d={area} fill="url(#trend-fill)" />
          <path d={line} fill="none" stroke="var(--series)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

          {points.map((p, i) => (i === 0 || i === points.length - 1) && (
            <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : 'end'} className="fill-muted-foreground">{p.label}</text>
          ))}

          {hp && hover != null && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + ih} className="stroke-foreground/25" />
              <circle cx={x(hover)} cy={y(hp.rate)} r="5" fill="var(--series)" stroke="var(--card)" strokeWidth="2" />
            </g>
          )}
          <rect
            x={PAD.left} y={PAD.top} width={iw} height={ih} fill="transparent"
            onPointerMove={onMove} onPointerLeave={() => setHover(null)}
          />
        </svg>

        {hp && hover != null && (
          <div
            role="status"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border bg-popover px-3 py-2 text-xs shadow-lg"
            style={{ left: x(hover), top: y(hp.rate) - 12 }}
          >
            <div className="font-semibold tabular text-sm">{pct(hp.rate)}</div>
            <div className="text-muted-foreground whitespace-nowrap">{hp.label}, {hp.sub}</div>
          </div>
        )}
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground w-fit">Show as table</summary>
        <table className="mt-2 w-full text-left tabular">
          <thead className="text-muted-foreground"><tr><th className="py-1 font-medium">Session</th><th className="font-medium">Subject</th><th className="font-medium text-right">Present</th></tr></thead>
          <tbody>
            {points.map((p, i) => (
              <tr key={i} className="border-t"><td className="py-1">{p.label}</td><td>{p.sub}</td><td className="text-right">{pct(p.rate)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
