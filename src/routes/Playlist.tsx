import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePlayer } from '@/components/PlayerProvider'
import { Loader2, Music, Play, Trash2, GripVertical } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from './useAuth'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

type PlaylistDetails = {
  id: string
  name: string
  user_id: string
}

type Story = {
  id: string
  title: string
  audio_url: string
  image_url: string | null
}

function SortableStoryItem({ story, index, onPlay, onRemove }: { story: Story; index: number; onPlay: () => void; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: story.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} className="group flex items-center justify-between gap-2 p-3 bg-white border rounded-lg shadow-sm">
      <div className="flex items-center gap-2 flex-grow">
        <button {...attributes} {...listeners} className="cursor-grab touch-none p-2 text-gray-400 hover:bg-gray-100 rounded-md">
          <GripVertical className="w-5 h-5" />
        </button>
        <button onClick={onPlay} className="flex items-center gap-4 flex-grow text-right cursor-pointer">
          <span className="text-gray-500 w-6">{index + 1}.</span>
          {story.image_url ? (
            <img src={story.image_url} alt={story.title} className="w-12 h-12 rounded-md object-cover" />
          ) : (
            <div className="w-12 h-12 bg-gray-100 rounded-md grid place-items-center">
              <Music className="w-6 h-6 text-gray-400" />
            </div>
          )}
          <span className="font-semibold group-hover:underline">{story.title}</span>
        </button>
      </div>
      <button onClick={onRemove} className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  )
}

export function Component() {
  const { playlistId } = useParams<{ playlistId: string }>()
  const player = usePlayer()
  const { user, loading: authLoading } = useAuth()
  const [playlist, setPlaylist] = useState<PlaylistDetails | null>(null)
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)


  const handleRemoveStory = async (storyId: string) => {
    if (!playlistId || !user) return

    const originalStories = [...stories]
    setStories(prev => prev.filter(s => s.id !== storyId)) // Optimistic update

    try {
      const { error } = await supabase
        .from('playlist_stories')
        .delete()
        .match({ playlist_id: playlistId, story_id: storyId, user_id: user.id })

      if (error) throw error
      toast.success('הסיפור הוסר מהרשימה.')
    } catch (e: any) {
      toast.error('שגיאה בהסרת הסיפור.')
      setStories(originalStories) // Revert on error
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = stories.findIndex((s) => s.id === active.id)
      const newIndex = stories.findIndex((s) => s.id === over.id)
      const newOrderedStories = arrayMove(stories, oldIndex, newIndex)
      const originalStories = [...stories]
      setStories(newOrderedStories) // Optimistic update

      const storyIds = newOrderedStories.map((s) => s.id)
      try {
        const { error: rpcError } = await supabase.rpc('update_playlist_story_order', {
          p_playlist_id: playlistId,
          p_story_ids: storyIds,
        })
        if (rpcError) throw rpcError
      } catch (e: any) {
        toast.error('שגיאה בשמירת הסדר החדש.')
        setStories(originalStories) // Revert on error
      }
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    const fetchUserAndData = async () => {
      setLoading(true)
      setError(null);
      if (authLoading) return; // Wait for auth state to be determined
      if (!playlistId) {
        setError('לא צוינה רשימת השמעה.')
        setLoading(false)
        return
      }

      try {
        const { data: playlistData, error: playlistError } = await supabase
          .from('playlists')
          .select('id, name, user_id')
          .eq('id', playlistId)
          .single()

        if (playlistError) throw new Error('רשימת ההשמעה לא נמצאה או שאין לך הרשאת גישה.')
        if (!user || playlistData.user_id !== user.id) throw new Error('אין לך הרשאת גישה לרשימה זו.')

        setPlaylist(playlistData)

        const { data: storiesData, error: storiesError } = await supabase
          .from('playlist_stories')
          .select('story:stories (id, title, audio_url, image_url)')
          .eq('playlist_id', playlistId)
          .order('sort_order', { ascending: true, nullsFirst: false })

        if (storiesError) throw storiesError

        setStories(storiesData.map(item => item.story).filter(Boolean) as Story[])
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }

    fetchUserAndData()
  }, [playlistId, user, authLoading])

  if (loading || authLoading) return <div className="p-6 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></div>
  if (error) return <div className="p-6 text-center text-red-600">{error}</div>

  return (
    <section className="max-w-4xl mx-auto px-4 py-10" dir="rtl">
      <div className="mb-8">
        <Link to="/my-playlists" className="text-sm text-blue-600 hover:underline">&larr; חזרה לרשימות שלי</Link>
        <h1 className="text-3xl font-bold mt-1">{playlist?.name}</h1>
        {stories.length > 0 && (
          <button
            onClick={() => player.playQueue(stories, 0)}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <Play className="w-5 h-5" />
            <span>נגן הכל</span>
          </button>
        )}
      </div>

      {stories.length > 0 ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={stories} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {stories.map((story, index) => (
                <SortableStoryItem
                  key={story.id}
                  story={story}
                  index={index}
                  onPlay={() => player.playQueue(stories, index)}
                  onRemove={() => handleRemoveStory(story.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : <p className="text-gray-500 text-center py-8">רשימת ההשמעה הזו ריקה.</p>}
    </section>
  )
}