import { Bell, CheckCircle } from 'lucide-react'
import { usePlayer } from './PlayerProvider'
import { usePush } from '@/lib/usePush'

export default function PushButton() {
  const player = usePlayer()
  const { isSupported, permission, isSubscribed, subscribe, loading } = usePush()

  const isPlayerVisible = player.current !== null

  if (loading || !isSupported) return null

  if (isSubscribed || permission === 'granted') {
    return (
      <div
        className={`fixed left-4 z-40 flex items-center gap-2 rounded-full bg-green-600 text-white shadow-lg px-3 py-2 text-sm transition-all duration-300 ${isPlayerVisible ? 'bottom-24' : 'bottom-4'}`}
        title="אתם רשומים לקבלת סיפור יומי"
      >
        <CheckCircle className="w-5 h-5" />
        <span>רשום לסיפור יומי</span>
      </div>
    )
  }

  if (permission !== 'granted') {
    return (
      <button
        className={`fixed left-4 z-40 w-12 h-12 rounded-full bg-blue-600 text-white shadow-lg grid place-items-center transition-all duration-300 ${isPlayerVisible ? 'bottom-24' : 'bottom-4'}`}
        onClick={subscribe}
        aria-label="הירשם לקבלת עדכונים"
        title="הירשם לקבלת עדכונים"
      >
        <Bell className="w-6 h-6" />
      </button>
    )
  }

  return null
}
