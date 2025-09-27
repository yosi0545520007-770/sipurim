import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from 'react-hot-toast'
import { Loader2 } from 'lucide-react'

export function Component() {
  const [f, setF] = useState({ name: '', phone: '', email: '', message: '' })
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      const { error } = await supabase.from('contact_messages').insert({ name: f.name, phone: f.phone, email: f.email, message: f.message })
      if (error) throw error
      toast.success('ההודעה נשלחה בהצלחה!')
      setF({ name: '', phone: '', email: '', message: '' })
    } catch (error: any) {
      toast.error(error.message || 'שגיאה בשליחת ההודעה.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="p-6 max-w-2xl mx-auto" dir="rtl">
      <h1 className="text-2xl font-bold mb-4">צור קשר</h1>
      <p className="text-gray-600 mb-6">נשמח לשמוע מכם! מלאו את הטופס ונחזור אליכם בהקדם.</p>
      <form onSubmit={submit} className="grid gap-4">
        <div>
          <label htmlFor="name" className="text-sm text-gray-600">שם מלא</label>
          <input id="name" type="text" required className="w-full mt-1 border rounded-lg p-2" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </div>
        <div>
          <label htmlFor="phone" className="text-sm text-gray-600">טלפון</label>
          <input id="phone" type="tel" required className="w-full mt-1 border rounded-lg p-2" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        </div>
        <div>
          <label htmlFor="email" className="text-sm text-gray-600">כתובת אימייל</label>
          <input id="email" type="email" required className="w-full mt-1 border rounded-lg p-2" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </div>
        <div>
          <label htmlFor="message" className="text-sm text-gray-600">תוכן ההודעה</label>
          <textarea id="message" required className="w-full mt-1 border rounded-lg p-2 min-h-[120px]" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
        </div>
        <button type="submit" disabled={busy} className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50 flex items-center justify-center gap-2">
          {busy && <Loader2 className="w-5 h-5 animate-spin" />}
          <span>{busy ? 'שולח...' : 'שליחה'}</span>
        </button>
      </form>
    </section>
  )
}
