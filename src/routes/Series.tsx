import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase' // או ../lib/supabase אם אין alias
import { Link } from 'react-router-dom'
import { List } from 'lucide-react'
import { toast } from 'react-hot-toast'

type SeriesRow = {
  id: string
  title: string // This was already correct, just confirming
  description: string | null
  cover_url: string | null
  created_at: string
}

type StoryTrack = {
  id: string
  title: string
  audio_url: string
  series_id: string
  series_title?: string
}

export function Component() {
  const [series, setSeries] = useState<SeriesRow[]>([])
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [playingSeriesId, setPlayingSeriesId] = useState<string | null>(null)
  const [logoUrl, setLogoUrl] = useState<string>('')

  useEffect(() => {
    (async () => {
      setLoading(true); setErr(null)
      const { data, error } = await supabase
        .from('series')
        .select('id,title,description,cover_url,created_at')
        .order('created_at', { ascending: false })
        .limit(50)
      if (error) setErr(error.message)
      setSeries(data || [])

      // Fetch site logo
      const { data: logoData } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'site_logo_url')
        .maybeSingle()
      setLogoUrl(logoData?.value || '/logo.png')

      setLoading(false)
    })()
  }, [])

  return (
    <section className="container mx-auto px-4 py-10" dir="rtl">
      <h1 className="text-2xl font-bold mb-4">סיפורים בהמשכים</h1>

      {loading && <div className="text-gray-500">טוען…</div>}
      {err && <div className="rounded-lg bg-red-50 text-red-700 p-3 mb-4">{err}</div>}
      {playingSeriesId && <div className="text-gray-500">טוען סדרה...</div>}

      <div className="grid md:grid-cols-3 gap-6">
        {series.map((s) => {
          return (
            <Link key={s.id} to={`/series/${s.id}`} className="group block rounded-2xl border bg-white overflow-hidden shadow-sm transition-shadow hover:shadow-md">
              <article>
                <div className="relative w-full aspect-[16/9] overflow-hidden bg-gray-100">
                  {s.cover_url || logoUrl ? (
                    <img
                      src={s.cover_url || logoUrl}
                      alt={s.title}
                      className={`w-full h-full ${s.cover_url ? 'object-cover' : 'object-contain p-4'}`}
                      loading="lazy" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-xs text-gray-400">ללא תמונה</div>
                  )}
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="text-lg font-semibold group-hover:underline">{s.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{s.description || '—'}</p>
                </div>
              </article>
            </Link>
          )
        })}
      </div>

      {!loading && !err && series.length === 0 && (
        <div className="mt-4 text-gray-500">אין סדרות להצגה כרגע.</div>
      )}
    </section>
  )
}
