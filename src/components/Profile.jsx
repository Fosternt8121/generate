import { useLiveQuery } from 'dexie-react-hooks'
import { db, spendSparks, setTheme, streakBadge } from '../db'
import { THEMES } from '../sparks'

export default function Profile() {
  const profile = useLiveQuery(() => db.profile.get(1), [])
  if (!profile) return null

  async function unlock(key) {
    const t = THEMES[key]
    if (profile.unlockedThemes.includes(key)) {
      await setTheme(key)
      return
    }
    const ok = await spendSparks(t.cost, key)
    if (!ok) alert('Не хватает искр')
  }

  return (
    <div className="profile">
      <div className="profile-card">
        <div className="profile-stat">
          <div className="profile-value">{profile.sparks}</div>
          <div className="profile-label">Искр</div>
        </div>
        <div className="profile-stat">
          <div className="profile-value">{profile.streak}</div>
          <div className="profile-label">Стрик</div>
        </div>
      </div>

      <div className="badge-line">
        Эмблема: <strong>{streakBadge(profile.streak || 0)}</strong>
      </div>

      <h3>Темы профиля</h3>
      <div className="theme-grid">
        {Object.entries(THEMES).map(([key, t]) => {
          const unlocked = profile.unlockedThemes.includes(key)
          const active = profile.theme === key
          return (
            <button
              key={key}
              className={`theme-item ${active ? 'theme-active' : ''}`}
              onClick={() => unlock(key)}
              style={{ borderColor: t.accent }}
            >
              <span className="theme-swatch" style={{ background: t.accent }} />
              <span className="theme-name">{t.label}</span>
              <span className="theme-cost">
                {active ? 'Активна' : unlocked ? 'Выбрать' : `${t.cost} ⚡`}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
