import { useLiveQuery } from 'dexie-react-hooks'
import { db, ACHIEVEMENTS } from '../db'

const ICONS = {
  first_spark: '✨',
  first_day: '🌅',
  streak_3: '🔥',
  streak_7: '🔥',
  streak_30: '🏆',
  sparks_100: '⚡',
  sparks_500: '🔥',
  theme_buyer: '🎨',
  custom_goal: '⭐',
  perfect_week: '👑'
}

export default function Achievements() {
  const profile = useLiveQuery(() => db.profile.get(1), [])
  const unlocked = profile?.achievements || []

  return (
    <div className="achievements">
      <div className="achievements-title">
        🏆 Достижения ({unlocked.length} / {ACHIEVEMENTS.length})
      </div>
      <div className="achievements-grid">
        {ACHIEVEMENTS.map(a => {
          const isUnlocked = unlocked.includes(a.code)
          return (
            <div key={a.code} className={`ach-item ${isUnlocked ? 'ach-unlocked' : ''}`}>
              <div className="ach-icon">{ICONS[a.code] || '🏅'}</div>
              <div>
                <div className="ach-name">{a.label}</div>
                <div className="ach-desc">{a.desc}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
