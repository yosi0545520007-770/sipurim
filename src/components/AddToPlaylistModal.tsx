import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Loader2, Plus, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from '@/routes/useAuth'

type Playlist = {
  id: string
  name: string
}

type AddToPlaylistModalProps = {
  storyId: string
  onClose: () => void
}

export function AddToPlaylistModal({ storyId, onClose }: AddToPlaylistModalProps) {
  const { user, loading: authLoading } = useAuth()
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)
  const [newPlaylistName, setNewPlaylistName] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    const fetchPlaylists = async () => {
      setLoading(true)
      if (authLoading) return;
      if (user) {
        const { data, error } = await supabase
          .from('playlists')
          .select('id, name')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) {
          toast.error('שגיאה בטעינת רשימות ההשמעה.')
        } else {
          setPlaylists(data || [])
        }
      }
      setLoading(false)
    }
    fetchPlaylists()
  }, [user, authLoading])

  const handleAddToPlaylist = async (playlistId: string) => {
    if (!user) return
    try {
      const { error } = await supabase
        .from('playlist_stories')
        .insert({ playlist_id: playlistId, story_id: storyId, user_id: user.id })

      if (error) {
        if (error.code === '23505') { // unique_violation
          toast.error('הסיפור כבר קיים ברשימה זו.')
        } else {
          throw error
        }
      } else {
        toast.success('הסיפור נוסף לרשימה!')
        onClose()
      }
    } catch (e: any) {
      toast.error(e.message || 'שגיאה בהוספת הסיפור.')
    }
  }

  const handleCreateAndAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPlaylistName.trim() || !user) return

    setIsCreating(true)
    try {
      // 1. Create new playlist
      const { data: newPlaylist, error: createError } = await supabase
        .from('playlists')
        .insert({ name: newPlaylistName, user_id: user.id })
        .select()
        .single()

      if (createError) throw createError

      // 2. Add story to the new playlist
      await handleAddToPlaylist(newPlaylist.id)
    } catch (e: any) {
      toast.error(e.message || 'שגיאה ביצירת הרשימה.')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <header className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-bold">הוסף לרשימת השמעה</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </header>
        <div className="p-4 overflow-y-auto space-y-3">
          {(loading || authLoading) && <div className="text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>}
          {!loading && playlists.map(playlist => (
            <button key={playlist.id} onClick={() => handleAddToPlaylist(playlist.id)} className="w-full text-right p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              {playlist.name}
            </button>
          ))}
        </div>
        <form onSubmit={handleCreateAndAdd} className="p-4 border-t flex gap-2">
          <input type="text" value={newPlaylistName} onChange={(e) => setNewPlaylistName(e.target.value)} placeholder="או צור רשימה חדשה" className="flex-grow p-2 border rounded-lg" required />
          <button type="submit" disabled={isCreating} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50">
            {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          </button>
        </form>
      </div>
    </div>
  )
}