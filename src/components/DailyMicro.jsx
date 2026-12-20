import { useLiveQuery } from 'dexie-react-hooks'
import { db, getTodayPlan, toggleGoal } from '../db'
import { useEffect, useState } from 'react'

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export default function DailyMicro() {
  const today = todayKey()
  const plan = useLiveQuery(() => db.daily.get(today), [today])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getTodayPlan().finally(() => setLoading(false))
  }, [])

  if (loading || !plan) return <p className="muted">Загружаем микро-цели...</p>

  const doneCount = plan.goals.filter(g => g.done).length
  const allDone = doneCount === plan.goals.length

  return (
    <div className="daily">
      <div className="daily-progress">
        Выполнено {doneCount} из {plan.goals.length}
        {allDone && <span className="all-done"> 🎉 День закрыт!</span>}
      </div>

      <ul className="goal-list">
        {plan.goals.map(g => (
          <li key={g.id} className={`goal-item ${g.done ? 'goal-done' : ''}`}>
            <button
              className="goal-check"
              onClick={() => toggleGoal(today, g.id)}
              aria-label="Отметить"
            >
              {g.done ? '✅' : '⬜'}
            </button>
            <span className="goal-emoji">{g.emoji}</span>
            <span className="goal-label">{g.label}</span>
            <span className="goal-spark">+2 ⚡</span>
          </li>
        ))}
      </ul>

      <p className="hint">
        Отмечай выполненные. За все три сразу — +10 ⚡ и +1 к стрику.
      </p>
    </div>
  )
}
