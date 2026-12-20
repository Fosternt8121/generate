import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

export default function Analytics() {
  const history = useLiveQuery(() => db.history.toArray(), []) || []

  const last7 = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    last7.push({
      iso,
      label: d.toLocaleDateString('ru-RU', { weekday: 'short' }),
      count: history.filter(h => h.date === iso).reduce((s, h) => s + (h.completed || 0), 0)
    })
  }

  const data = {
    labels: last7.map(x => x.label),
    datasets: [
      {
        label: 'Выполнено целей',
        data: last7.map(x => x.count),
        backgroundColor: 'rgba(245, 158, 11, 0.7)',
        borderRadius: 8,
        maxBarThickness: 32
      }
    ]
  }

  const options = {
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#9aa0ae' }, grid: { display: false } },
      y: { ticks: { color: '#9aa0ae', stepSize: 1 }, grid: { color: '#2a2e37' } }
    }
  }

  const totalDone = history.reduce((s, h) => s + (h.completed || 0), 0)
  const totalAll = history.length

  return (
    <div className="analytics">
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{totalDone}</div>
          <div className="stat-label">Всего целей</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalAll}</div>
          <div className="stat-label">Записей</div>
        </div>
      </div>

      <div className="chart-card">
        <h3>Цели за 7 дней</h3>
        <Bar data={data} options={options} />
      </div>
    </div>
  )
}
