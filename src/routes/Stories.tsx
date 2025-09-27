import { useEffect, useState, useRef, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { usePlayer } from '@/components/PlayerProvider'
import { useHeard } from '@/lib/heard'
import { Heart, Loader2, PlusCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { AddToPlaylistModal } from '@/components/AddToPlaylistModal'
import { useAuth } from './useAuth'

type Story = {
  id: string
  title: string
  excerpt: string | null
  image_url: string | null
  audio_url: string | null
  publish_at: string | null
  play_date: string | null
  category_id: string | null
  is_favorited: boolean // New property to track favorite status
}

type Category = { id: string; title: string }

export function Component() {
  const player = usePlayer()
  const { isHeard } = useHeard()
  const { user, loading: authLoading } = useAuth()

  const [items, setItems] = useState<Story[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [hideHeard, setHideHeard] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)
  const [err, setErr] = useState<string | null>(null)
  const PAGE_SIZE = 24
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [storyToAdd, setStoryToAdd] = useState<string | null>(null)

  useEffect(() => {
    const fetchStories = async () => {
      try {
        setLoading(true); setErr(null)
        const { data: cats } = await supabase.from('categories').select('id,title').order('title')
        setCategories((cats || []))

        // Use an RPC function to fetch stories and their favorite status for the current user
        let rpcParams: any = { _limit: PAGE_SIZE, _offset: 0 }
        if (categoryFilter) {
          rpcParams._category_id = categoryFilter
        }

        const { data, error } = await supabase.rpc('get_stories_with_favorites', rpcParams)

        if (error) throw error
        const list = (data || []) as Story[]
        setItems(list)
        setHasMore(list.length === PAGE_SIZE)
      } catch (e: any) {
        setErr(e.message || 'שגיאה בטעינת סיפורים')
      } finally {
        setLoading(false)
      }
    }
    fetchStories()
  }, [categoryFilter, user])

  async function loadMore() {
    try {
      const start = items.length
      setIsLoadingMore(true)

      let rpcParams: any = { _limit: PAGE_SIZE, _offset: start }
      if (categoryFilter) {
        rpcParams._category_id = categoryFilter
      }

      const { data, error } = await supabase.rpc('get_stories_with_favorites', rpcParams)

      if (error) throw error
      const list = (data || []) as Story[]
      setItems(prev => [...prev, ...list])
      if (list.length < PAGE_SIZE) setHasMore(false)
    } catch (e: any) {
      setErr(e.message || 'שגיאה בטעינת סיפורים')
    } finally {
      setIsLoadingMore(false)
    }
  }

  const toggleFavorite = async (storyId: string, isFavorited: boolean) => {
    if (!user) {
      toast.error('יש להתחבר כדי לסמן סיפורים אהובים.')
      return
    }

    // Optimistic UI update
    setItems(items.map(item => item.id === storyId ? { ...item, is_favorited: !isFavorited } : item))

    try {
      if (isFavorited) {
        await supabase.from('favorite_stories').delete().match({ user_id: user.id, story_id: storyId })
      } else {
        await supabase.from('favorite_stories').insert({ user_id: user.id, story_id: storyId })
      }
    } catch (error) {
      // Revert on error
      setItems(items.map(item => item.id === storyId ? { ...item, is_favorited: isFavorited } : item))
      toast.error('שגיאה בעדכון מועדפים.')
    }
  }

  // Filtering
  let visible = items
  if (hideHeard) {
    visible = items.filter(s => {
      const pg = player.getProgress(s.id)
      const doneByProgress = !!pg && pg.dur > 0 && pg.pos >= pg.dur - 2
      return !doneByProgress && !isHeard(s.id)
    })
  }

  return (
    <section className="p-6 max-w-6xl mx-auto" dir="rtl">
      {user && storyToAdd && (
        <AddToPlaylistModal
          storyId={storyToAdd}
          onClose={() => setStoryToAdd(null)}
        />
      )}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap justify-start w-full">
          {categories.length > 0 && (
            <select
              className="border rounded-lg p-2 bg-white text-sm"
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            >
              <option value="">בחר/י קטגוריה להשמעה</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setHideHeard(v => !v)}
            className={`px-3 py-2 rounded-lg border text-sm transition-colors ${hideHeard ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700'}`}
          >
            {hideHeard ? 'סינון פעיל' : 'הסתר סיפורים ששמעתי'}
          </button>
        </div>
      </div>

      {err && <div className="bg-red-50 text-red-700 p-3 rounded mb-4">{err}</div>}
      {(loading || authLoading) && items.length === 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="rounded-2xl border bg-white overflow-hidden shadow-sm">
              <div className="w-full aspect-[16/9] bg-gray-200 animate-pulse"></div>
              <div className="p-4 space-y-3">
                <div className="h-5 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-full animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6 animate-pulse"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((story, index) => {
          const img = story.image_url || ''
          const pg = player.getProgress(story.id)
          const started = !!pg && (pg.pos || 0) > 0
          const done = (!!pg && pg.dur > 0 && pg.pos >= pg.dur - 2) || isHeard(story.id)

          return (
            <motion.div
              key={story.id} // Use story.id for a stable key
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: (index % PAGE_SIZE) * 0.05 }}
            >
              <Link
                to={`/story/${story.id}`}
                className="relative block rounded-2xl border bg-white overflow-hidden shadow-sm transition-shadow hover:shadow-md h-full"
              >
              <article>
                {(done || started) && (
                  <span className={`absolute top-2 right-2 text-[11px] px-2 py-0.5 rounded-full z-10 ${done ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'} animate-in fade-in zoom-in-95`}>
                    {done ? 'שמעתי את הסיפור' : 'אני באמצע הסיפור'}
                  </span>
                )}
                {user && (
                  <>
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        toggleFavorite(story.id, story.is_favorited)
                      }}
                      className="absolute top-2 left-2 z-10 p-1.5 rounded-full bg-white/70 backdrop-blur-sm"
                    >
                      <Heart className={`w-5 h-5 transition-colors ${story.is_favorited ? 'text-red-500 fill-red-500' : 'text-gray-500'}`} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setStoryToAdd(story.id)
                      }}
                      className="absolute top-12 left-2 z-10 p-1.5 rounded-full bg-white/70 backdrop-blur-sm"
                    >
                      <PlusCircle className="w-5 h-5 text-gray-500 hover:text-blue-600" />
                    </button>
                  </>
                )}

                <div className="relative w-full aspect-[16/9] overflow-hidden bg-gray-100 group">
                  <div className="w-full h-full">
                    {img ? (
                      <img src={img} alt={story.title} className="w-full h-full object-cover object-center" loading="lazy" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-xs text-gray-400">ללא תמונה</div>
                    )}
                  </div>
                  {story.audio_url && (
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        player.playTrack({ id: story.id, title: story.title, audio_url: story.audio_url! })
                      }}
                      className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35 text-white text-sm font-medium text-center p-3"
                      aria-label={`נגן את ${story.title}`}
                    >
                      <span className="px-3 py-1 rounded-full bg-black/60 text-xs sm:text-sm">לחצו להאזנה לסיפור</span>
                    </button>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <h2 className="text-lg font-semibold">{story.title}</h2>
                  {story.excerpt && <p className="text-sm text-gray-600 line-clamp-3">{story.excerpt}</p>}
                </div>
              </article>
              </Link>
            </motion.div>
          )
        })}
      </div>
      
      {/* Infinite Scroll Trigger */}
      {isLoadingMore && (
        <div className="mt-6 text-center flex justify-center items-center gap-2 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>טוען סיפורים נוספים...</span>
        </div>
      )}

      {/* This empty div is the trigger for the IntersectionObserver */}
      <div
        ref={useCallback(node => {
          if (isLoadingMore || !hasMore) return;
          const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) { loadMore(); }
          });
          if (node) observer.observe(node);
          return () => { if (node) observer.unobserve(node); };
        }, [isLoadingMore, hasMore])}
      />
    </section>
  )
}
