import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Loader2, Trash2, Plus } from 'lucide-react'
import { toast } from 'react-hot-toast'

type TeamMember = {
  id: string
  name: string
  role: string
  description: string
}

type AboutData = {
  title: string
  story: string
  team_title: string
  team: TeamMember[]
}

const SETTINGS_KEY = 'about_page_data'

const defaultData: AboutData = {
  title: 'הסיפור של הסיפורים',
  story: 'הכל התחיל בתקופת הקורונה...',
  team_title: 'האנשים שמאחורי האתר',
  team: [],
}

export function Component() {
  const [data, setData] = useState<AboutData>(defaultData)
  const [loading, setLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const { data: setting, error } = await supabase
          .from('settings')
          .select('value')
          .eq('key', SETTINGS_KEY)
          .single()

        if (error && error.code !== 'PGRST116') throw error // Ignore "no rows found"

        if (setting?.value) {
          setData(setting.value as AboutData)
        }
      } catch (e: any) {
        toast.error(e.message || 'שגיאה בטעינת הנתונים')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleFieldChange = (field: keyof AboutData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }))
  }

  const handleTeamChange = (index: number, field: keyof TeamMember, value: string) => {
    const newTeam = [...data.team]
    newTeam[index] = { ...newTeam[index], [field]: value }
    setData(prev => ({ ...prev, team: newTeam }))
  }

  const addTeamMember = () => {
    const newMember: TeamMember = { id: crypto.randomUUID(), name: '', role: '', description: '' }
    setData(prev => ({ ...prev, team: [...prev.team, newMember] }))
  }

  const removeTeamMember = (index: number) => {
    if (confirm('האם למחוק את חבר/ת הצוות?')) {
      const newTeam = data.team.filter((_, i) => i !== index)
      setData(prev => ({ ...prev, team: newTeam }))
    }
  }

  const handleSave = async () => {
    setIsBusy(true)
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: SETTINGS_KEY, value: data })

      if (error) throw error
      toast.success('הנתונים נשמרו בהצלחה!')
    } catch (e: any) {
      toast.error(e.message || 'שגיאה בשמירת הנתונים')
    } finally {
      setIsBusy(false)
    }
  }

  if (loading) return <div className="p-6">טוען...</div>

  return (
    <section className="p-6 space-y-6" dir="rtl">
      <h1 className="text-2xl font-bold">ניהול דף "אודות"</h1>

      <div className="p-4 border rounded-2xl bg-white space-y-4">
        <h2 className="text-lg font-semibold">תוכן כללי</h2>
        <div>
          <label className="text-sm text-gray-600">כותרת ראשית</label>
          <input type="text" value={data.title} onChange={e => handleFieldChange('title', e.target.value)} className="w-full mt-1 border rounded-lg p-2" />
        </div>
        <div>
          <label className="text-sm text-gray-600">הסיפור שלנו (טקסט פתיחה)</label>
          <textarea value={data.story} onChange={e => handleFieldChange('story', e.target.value)} className="w-full mt-1 border rounded-lg p-2 min-h-[120px]" />
        </div>
      </div>

      <div className="p-4 border rounded-2xl bg-white space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <label className="text-lg font-semibold">ניהול צוות</label>
            <input type="text" value={data.team_title} onChange={e => handleFieldChange('team_title', e.target.value)} placeholder="כותרת אזור הצוות" className="w-full max-w-sm mt-1 border rounded-lg p-2 text-sm" />
          </div>
          <button onClick={addTeamMember} className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1">
            <Plus className="w-4 h-4" /> הוסף איש צוות
          </button>
        </div>
        <div className="space-y-4">
          {data.team && data.team.map((member, index) => (
            <div key={member.id} className="p-3 border rounded-lg bg-gray-50 relative">
              <button onClick={() => removeTeamMember(index)} className="absolute top-2 left-2 p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="שם" value={member.name} onChange={e => handleTeamChange(index, 'name', e.target.value)} className="border rounded-md p-2" />
                <input type="text" placeholder="תפקיד" value={member.role} onChange={e => handleTeamChange(index, 'role', e.target.value)} className="border rounded-md p-2" />
              </div>
              <textarea placeholder="תיאור" value={member.description} onChange={e => handleTeamChange(index, 'description', e.target.value)} className="w-full mt-2 border rounded-md p-2" />
            </div>
          ))}
        </div>
      </div>

      <div className="text-left">
        <button onClick={handleSave} disabled={isBusy} className="bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50 flex items-center gap-2">
          {isBusy && <Loader2 className="w-5 h-5 animate-spin" />}
          <span>שמור שינויים</span>
        </button>
      </div>
    </section>
  )
}