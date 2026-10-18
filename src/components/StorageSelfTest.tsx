import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { getSignedPhotoUrl, loadImageForFaceApi } from '@/lib/storage'
import { Button } from '@/components/ui/button'

// Phase 1 acceptance check: upload → signed URL → loads with crossOrigin → canvas readable → cleanup.
// ponytail: setup-time diagnostic on the home placeholder; drop or move to an admin page in Phase 7.
export function StorageSelfTest() {
  const [log, setLog] = useState<string[]>([])
  const [running, setRunning] = useState(false)

  async function run() {
    setRunning(true)
    const out: string[] = []
    const step = (s: string) => { out.push(s); setLog([...out]) }
    const path = `_selftest/${crypto.randomUUID()}.png`
    try {
      const c = document.createElement('canvas')
      c.width = c.height = 8
      c.getContext('2d')!.fillRect(0, 0, 8, 8)
      const blob = await new Promise<Blob>((r, j) => c.toBlob(b => (b ? r(b) : j(new Error('toBlob failed'))), 'image/png'))

      const up = await supabase.storage.from('enrolment-photos').upload(path, blob, { contentType: 'image/png' })
      if (up.error) throw up.error
      step('✓ upload to private bucket')

      const url = await getSignedPhotoUrl('enrolment-photos', path, 60)
      step('✓ signed URL created')

      const img = await loadImageForFaceApi(url)
      step(`✓ image loaded (${img.naturalWidth}×${img.naturalHeight})`)

      const t = document.createElement('canvas')
      t.width = t.height = 8
      const ctx = t.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      ctx.getImageData(0, 0, 1, 1) // throws if the canvas is tainted
      step('✓ canvas readable (not tainted)')
    } catch (e) {
      step(`✗ ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      const rm = await supabase.storage.from('enrolment-photos').remove([path])
      step(rm.error ? `✗ cleanup: ${rm.error.message}` : '✓ test file removed')
      setRunning(false)
    }
  }

  return (
    <div className="mt-6 text-left">
      <Button variant="outline" onClick={run} disabled={running}>Run storage self-test</Button>
      {log.length > 0 && (
        <ul role="status" className="mt-3 grid gap-1 font-mono text-sm">
          {log.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      )}
    </div>
  )
}
