import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, initProfile } from './db'
import { THEMES } from './sparks'
import DailyMicro from './components/DailyMicro'
import Profile from './components/Profile'
import History from './components/History'

export default function App() {
  const [tab, setTab] = useState('daily')
  const profile = useLiveQuery(() => db.profile.get(1), [])

  useEffect(() => {
    initProfile()
  }, [])

  useEffect(() => {
    const theme = THEMES[profile?.theme] || THEMES.ember
    document.documentElement.style.setProperty('--accent', theme.accent)
    document.documentElement.style.setProperty('--bg', theme.bg)
    document.body.style.background = theme.bg
  }, [profile?.theme])

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>⚡ Spark Daily</h1>
          <p>Три микро-цели. Каждый день.</p>
        </div>
        <div className="header-right">
          <span className="chip">⚡ {profile?.sparks || 0}</span>
          <span className="chip chip-streak">🔥 {profile?.streak || 0} дн.</span>
        </div>
      </header>

      <nav className="tabs">
        <button
          className={`tab ${tab === 'daily' ? 'tab-active' : ''}`}
          onClick={() => setTab('daily')}
        >
          Сегодня
        </button>
        <button
          className={`tab ${tab === 'profile' ? 'tab-active' : ''}`}
          onClick={() => setTab('profile')}
        >
          Профиль
        </button>
        <button
          className={`tab ${tab === 'history' ? 'tab-active' : ''}`}
          onClick={() => setTab('history')}
        >
          История
        </button>
      </nav>

      <main>
        {tab === 'daily' && <DailyMicro />}
        {tab === 'profile' && <Profile />}
        {tab === 'history' && <History />}
      </main>
    </div>
  )
}
