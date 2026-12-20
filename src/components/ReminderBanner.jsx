import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, setReminderTime } from '../db'

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export default function ReminderBanner() {
  const profile = useLiveQuery(() => db.profile.get(1), [])
  const today = todayKey()
  const plan = useLiveQuery(() => db.daily.get(today), [today])
  const [time, setTime] = useState('')

  useEffect(() => {
    if (profile?.reminderTime) setTime(profile.reminderTime)
  }, [profile?.reminderTime])

  useEffect(() => {
    if (!profile?.reminderTime) return
    if (!('Notification' in window)) return

    async function schedule() {
      if (Notification.permission === 'default') {
        await Notification.requestPermission()
      }
      if (Notification.permission !== 'granted') return

      const [h, m] = profile.reminderTime.split(':').map(Number)
      const now = new Date()
      const target = new Date()
      target.setHours(h, m, 0, 0)
      if (target <= now) return

      const delay = target.getTime() - now.getTime()
      const timer = setTimeout(() => {
        if (profile.lastReminderDate === today) return
        new Notification('Spark Daily', {
          body: 'Твои 3 микро-цели ждут. Закрой день!',
          icon: '/generate/pwa-192x192.png'
        })
        db.profile.update(1, { lastReminderDate: today })
      }, delay)

      return () => clearTimeout(timer)
    }

    schedule()
  }, [profile?.reminderTime])

  if (!profile) return null

  const doneCount = plan?.goals.filter(g => g.done).length || 0
  const total = plan?.goals.length || 3
  const left = total - doneCount

  return (
    <div className="reminder-banner">
      <div className="reminder-text">
        Сегодня: <strong>{doneCount}/{total}</strong>{' '}
        {left > 0 ? `— осталось ${left}` : '— всё закрыто! 🎉'}
      </div>
      <div className="reminder-time">
        <label>Напоминание:</label>
        <input
          type="time"
          value={time}
          onChange={e => setTime(e.target.value)}
          onBlur={() => setReminderTime(time)}
        />
      </div>
    </div>
  )
}
