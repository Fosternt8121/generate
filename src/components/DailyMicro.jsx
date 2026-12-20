import { useLiveQuery } from 'dexie-react-hooks'
import { db, getTodayPlan, toggleGoal, addCustomGoal } from '../db'
import { useEffect, useState } from 'react'

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export default function DailyMicro() {
  const today = todayKey()
  const plan = useLiveQuery(() => db.daily.get(today), [today])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [label, setLabel] = useState('')
  const [emoji, setEmoji] = useState('⭐')

  useEffect(() => {
    getTodayPlan().finally(() => setLoading(false))
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!label.trim()) return
    await addCustomGoal(label, emoji)
    setLabel('')
    setEmoji('⭐')
    setShowAdd(false)
  }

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
            <button className="goal-check" onClick={() => toggleGoal(today, g.id)} aria-label="Отметить">
              {g.done ? '✅' : '⬜'}
            </button>
            <span className="goal-emoji">{g.emoji}</span>
            <span className="goal-label">{g.label}</span>
            <span className="goal-spark">+2 ⚡</span>
          </li>
        ))}
      </ul>

      <p className="hint">Отмечай выполненные. За все три сразу — +10 ⚡ и +1 к стрику.</p>

      <div className="custom-goal-box">
        {!showAdd ? (
          <button className="btn" onClick={() => setShowAdd(true)}>➕ Добавить свою цель</button>
        ) : (
          <form className="custom-form" onSubmit={handleAdd}>
            <input
              className="input"
              value={emoji}
              onChange={e => setEmoji(e.target.value)}
              maxLength={2}
              placeholder="🔥"
              style={{ width: 56, textAlign: 'center' }}
            />
            <input
              className="input"
              value={label}
              onChange={e => setLabel(e.target.value)}
              placeholder="Например: 10 отжиманий"
            />
            <button className="btn btn-primary" type="submit">Сохранить</button>
            <button className="btn" type="button" onClick={() => setShowAdd(false)}>Отмена</button>
          </form>
        )}
      </div>
    </div>
  )
}
