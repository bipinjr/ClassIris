import { supabase } from '@/integrations/supabase/client'

export type Bucket = 'enrolment-photos' | 'session-photos'

/** Signed URL for a private object. Harvested from klesnc-main, minus its legacy public-URL / Drive handling. */
export async function getSignedPhotoUrl(bucket: Bucket, path: string, expiresIn = 3600): Promise<string> {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn)
  if (error || !data) throw error ?? new Error('No signed URL returned')
  return data.signedUrl
}

/**
 * Load an image the canvas can read. crossOrigin is required or the canvas is tainted
 * and descriptor extraction fails; the cache-busted retry fixes an intermittent failure. (klesnc-main)
 */
export function loadImageForFaceApi(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img1 = new Image()
    img1.crossOrigin = 'anonymous'
    img1.onload = () => resolve(img1)
    img1.onerror = () => {
      const img2 = new Image()
      img2.crossOrigin = 'anonymous'
      img2.onload = () => resolve(img2)
      img2.onerror = () => reject(new Error('Failed to load image'))
      img2.src = url + (url.includes('?') ? '&' : '?') + 't=' + Date.now()
    }
    img1.src = url
  })
}
