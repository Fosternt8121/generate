import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export default function History() {
  const items = useLiveQuery(
    () => db.history.orderBy('date').reverse().toArray(),
    []
  ) || []

  if (items.length === 0) {
    return <p className="muted">История пока пуста. Начни отмечать цели!</p>
  }

  return (
    <ul className="history-list">
      {items.map(item => (
        <li
          key={item.date}
          className={`history-item ${item.allDone ? 'history-done' : ''}`}
        >
          <span className="history-date">{item.date}</span>
          <span className="history-count">
            {item.completed} / {item.total}
          </span>
          {item.allDone && <span className="history-badge">все 3 🎉</span>}
        </li>
      ))}
    </ul>
  )
}
