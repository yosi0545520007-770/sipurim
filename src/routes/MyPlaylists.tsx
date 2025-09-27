import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Link } from 'react-router-dom'
import { Loader2, Plus, Music, Trash2, Pencil, Check, X as CloseIcon } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'react-hot-toast'

type Playlist = {
  id: string
  name: string
  created_at: string
}

export function Component() {
  const { user, loading: authLoading } = useAuth()
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newPlaylistName, setNewPlaylistName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  useEffect(() => {
    const fetchPlaylists = async () => {
      setLoading(true)
      if (user && !authLoading) {
        try {
          const { data, error: playlistError } = await supabase
            .from('playlists')
            .select('id, name, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })

          if (playlistError) throw playlistError
          setPlaylists(data || [])
        } catch (e: any) {
          setError(e.message || 'שגיאה בטעינת רשימות ההשמעה')
        }
      }
      setLoading(false)
    }

    fetchPlaylists()
  }, [user, authLoading])

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPlaylistName.trim() || !user) return

    setIsCreating(true)
    try {
      const { data, error } = await supabase
        .from('playlists')
        .insert({ name: newPlaylistName, user_id: user.id })
        .select()
        .single()

      if (error) throw error
      if (data) setPlaylists(prev => [data, ...prev])
      setNewPlaylistName('')
    } catch (e: any) {
      toast.error(e.message || 'שגיאה ביצירת רשימת השמעה')
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeletePlaylist = async (playlistId: string) => {
    if (!window.confirm('האם למחוק את רשימת ההשמעה? פעולה זו אינה הפיכה.')) {
      return
    }
    try {
      const { error } = await supabase.from('playlists').delete().match({ id: playlistId })
      if (error) throw error
      setPlaylists(prev => prev.filter(p => p.id !== playlistId))
      toast.success('רשימת ההשמעה נמחקה.')
    } catch (e: any) {
      toast.error(e.message || 'שגיאה במחיקת רשימת ההשמעה.')
    }
  }

  const handleStartEdit = (playlist: Playlist) => {
    setEditingId(playlist.id)
    setEditingName(playlist.name)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingName('')
  }

  const handleSaveEdit = async (playlistId: string) => {
    if (!editingName.trim()) return
    try {
      const { data, error } = await supabase
        .from('playlists')
        .update({ name: editingName })
        .eq('id', playlistId)
        .select()
        .single()
      if (error) throw error
      setPlaylists(prev => prev.map(p => p.id === playlistId ? data : p))
      handleCancelEdit()
      toast.success('שם רשימת ההשמעה עודכן.')
    } catch (e: any) {
      toast.error(e.message || 'שגיאה בעדכון שם הרשימה.')
    }
  }

  if (loading || authLoading) {
    return <div className="p-6 text-center">טוען...</div>
  }

  if (!user && !authLoading) {
    return <div className="p-6 text-center">יש להתחבר כדי לראות את רשימות ההשמעה שלך.</div>
  }

  return (
    <section className="max-w-4xl mx-auto px-4 py-10" dir="rtl">
      <h1 className="text-3xl font-bold mb-6">רשימות ההשמעה שלי</h1>

      <form onSubmit={handleCreatePlaylist} className="mb-8 flex gap-2">
        <input
          type="text"
          value={newPlaylistName}
          onChange={(e) => setNewPlaylistName(e.target.value)}
          placeholder="שם רשימת ההשמעה החדשה"
          className="flex-grow p-2 border rounded-lg"
          required
        />
        <button type="submit" disabled={isCreating} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50">
          {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          <span>צור רשימה</span>
        </button>
      </form>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded mb-4">{error}</div>}

      <div className="space-y-3">
        {playlists.length > 0 ? (
          playlists.map(playlist =>
            editingId === playlist.id ? (
              <div key={playlist.id} className="flex items-center gap-2 p-4 bg-white border rounded-lg shadow-sm">
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="flex-grow p-2 border rounded-lg"
                  autoFocus
                />
                <button onClick={() => handleSaveEdit(playlist.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-full"><Check className="w-5 h-5" /></button>
                <button onClick={handleCancelEdit} className="p-2 text-red-600 hover:bg-red-50 rounded-full"><CloseIcon className="w-5 h-5" /></button>
              </div>
            ) : (
              <div key={playlist.id} className="flex items-center justify-between gap-4 p-4 bg-white border rounded-lg shadow-sm">
                <Link to={`/playlist/${playlist.id}`} className="flex items-center gap-4 flex-grow hover:underline">
                  <Music className="w-6 h-6 text-blue-500" />
                  <span className="font-semibold">{playlist.name}</span>
                </Link>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleStartEdit(playlist)} className="p-2 text-gray-400 hover:text-blue-600 rounded-full hover:bg-blue-50">
                    <Pencil className="w-5 h-5" />
                  </button>
                  <button onClick={() => handleDeletePlaylist(playlist.id)} className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
        ) : (
          <p className="text-gray-500">עדיין לא יצרת רשימות השמעה.</p>
        )}
      </div>
    </section>
  )
}