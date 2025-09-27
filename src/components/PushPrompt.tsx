import { useEffect, useState } from 'react'
import { usePush } from '@/lib/usePush'

const SEEN_KEY = 'push_prompt_seen_v2' // Changed key to force re-prompt

export default function PushPrompt() {
  const [show, setShow] = useState(false)
  const { isSupported, permission, isSubscribed, subscribe, loading } = usePush()

  useEffect(() => {
    const seen = localStorage.getItem(SEEN_KEY) === '1'
    // Show prompt if supported, user hasn't made a choice, hasn't seen the prompt, and isn't subscribed.
    if (!loading && isSupported && permission === 'default' && !isSubscribed && !seen) {
      const t = setTimeout(() => setShow(true), 800)
      return () => clearTimeout(t)
    }
  }, [isSupported, permission, isSubscribed, loading])

  async function onApprove() {
    await subscribe()
    localStorage.setItem(SEEN_KEY, '1')
    setShow(false)
  }

  function onDismiss() {
    localStorage.setItem(SEEN_KEY, '1')
    setShow(false)
  }

  if (!show) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] grid place-items-center p-4" dir="rtl">
      <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md w-full relative">
        <button onClick={onDismiss} className="absolute top-2 left-2 p-2 text-gray-400 hover:text-gray-600 rounded-full" title="סגירה">✕</button>
        <img src="/logo.png" alt="לוגו סיפורים" className="w-20 h-20 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          לחצו וקבלו סיפור יומי בשעה 19:00
        </h2>
        <p className="text-gray-600 mb-6">
          הצטרפו לאלפי הורים וילדים וקבלו עדכון יומי עם סיפור חדש, ישירות למכשיר שלכם.
        </p>
        <button onClick={onApprove} className="w-full bg-blue-600 text-white rounded-full px-6 py-3 font-semibold text-lg shadow-lg hover:bg-blue-700 transition-transform hover:scale-105">
          כן, אני רוצה סיפור יומי!
        </button>
      </div>
    </div>
  )
}
