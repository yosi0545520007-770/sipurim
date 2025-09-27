import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePlayer } from '@/components/PlayerProvider'
import { Loader2, Play, Music } from 'lucide-react'

type SeriesDetails = {
  id: string
  title: string
  description: string | null
  cover_url: string | null
}

type Story = {
  id: string
  title: string
  audio_url: string
  series_id: string
  series_title?: string
}

export function Component() {
  const { seriesId } = useParams<{ seriesId: string }>()
  const player = usePlayer()
  const [series, setSeries] = useState<SeriesDetails | null>(null)
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [logoUrl, setLogoUrl] = useState<string>('')

  useEffect(() => {
    const fetchSeriesData = async () => {
      if (!seriesId) {
        setError('לא צוינה סדרה.')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Fetch series details
        const { data: seriesData, error: seriesError } = await supabase
          .from('series')
          .select('id, title, description, cover_url')
          .eq('id', seriesId)
          .single()

        if (seriesError) throw new Error('הסדרה לא נמצאה.')
        setSeries(seriesData)

        // Fetch site logo for fallback
        const { data: logoData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'site_logo_url')
          .maybeSingle()
        setLogoUrl(logoData?.value || '/logo.png')

        // Fetch stories for the series
        const { data: storiesData, error: storiesError } = await supabase
          .from('stories')
          .select('id, title, audio_url, series_id')
          .eq('series_id', seriesId)
          .not('audio_url', 'is', null)
          .order('series_order', { ascending: true })

        if (storiesError) throw storiesError

        const tracks = (storiesData || []).map(story => ({
          ...story,
          series_title: seriesData.title,
        })) as Story[]

        setStories(tracks)
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }

    fetchSeriesData()
  }, [seriesId])

  if (loading) return <div className="p-6 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></div>
  if (error) return <div className="p-6 text-center text-red-600">{error}</div>
  if (!series) return <div className="p-6 text-center text-gray-500">לא נמצאה סדרה.</div>

  return (
    <section className="max-w-4xl mx-auto px-4 py-10" dir="rtl">
      <div className="mb-8 grid md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-1">
          {series.cover_url || logoUrl ? (
            <img
              src={series.cover_url || logoUrl}
              alt={series.title}
              className={`w-full rounded-lg shadow-md aspect-video ${series.cover_url ? 'object-cover' : 'object-contain p-4 bg-white'}`}
            />
          ) : (
            <div className="w-full aspect-video bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">ללא תמונה</div>
          )}
        </div>
        <div className="md:col-span-2">
          <Link to="/series" className="text-sm text-blue-600 hover:underline">&larr; חזרה לכל הסדרות</Link>
          <h1 className="text-3xl font-bold mt-1">{series.title}</h1>
          {series.description && <p className="text-lg text-gray-600 mt-2">{series.description}</p>}
          {stories.length > 0 && (
            <button
              onClick={() => player.playQueue(stories, 0)}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <Play className="w-5 h-5" />
              <span>נגן את כל הסדרה</span>
            </button>
          )}
        </div>
      </div>

      {stories.length > 0 ? (
        <div className="space-y-2">
          {stories.map((story, index) => (
            <button key={story.id} onClick={() => player.playQueue(stories, index)} className={`w-full text-right p-3 rounded-lg transition-colors flex items-center gap-3 ${player.current?.id === story.id ? 'bg-blue-50' : 'hover:bg-gray-100'}`}>
              <span className="text-sm text-gray-500">{index + 1}.</span>
              <span className={`font-medium ${player.current?.id === story.id ? 'text-blue-600' : ''}`}>{story.title}</span>
            </button>
          ))}
        </div>
      ) : <p className="text-gray-500 text-center py-8">לא נמצאו פרקים לסדרה זו.</p>}
    </section>
  )
}