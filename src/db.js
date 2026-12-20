import Dexie from 'dexie'

export const db = new Dexie('SparkDailyDB')

db.version(1).stores({
  daily: 'date',
  profile: 'id',
  history: '++id, date'
})

export const MICRO_GOALS = [
  { id: 'stretch', label: '5 минут растяжки', emoji: '🤸' },
  { id: 'read2', label: 'Прочитать 2 страницы книги', emoji: '📖' },
  { id: 'idea', label: 'Записать 1 идею', emoji: '💡' },
  { id: 'water', label: 'Выпить стакан воды', emoji: '💧' },
  { id: 'walk', label: 'Пройти 1000 шагов', emoji: '🚶' },
  { id: 'breath', label: 'Сделать 10 глубоких вдохов', emoji: '🌬' },
  { id: 'clean', label: 'Убрать 5 минут', emoji: '🧹' },
  { id: 'no_phone', label: '5 минут без телефона', emoji: '📵' },
  { id: 'gratitude', label: 'Записать 1 благодарность', emoji: '🙏' },
  { id: 'pushups', label: '10 приседаний', emoji: '🏋️' },
  { id: 'learn', label: 'Выучить 1 новое слово', emoji: '🧠' },
  { id: 'sleep', label: 'Лечь спать на 10 минут раньше', emoji: '😴' }
]

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export async function initProfile() {
  const profile = await db.profile.get(1)
  if (!profile) {
    await db.profile.put({
      id: 1,
      sparks: 0,
      streak: 0,
      lastActiveDate: null,
      theme: 'ember',
      unlockedThemes: ['ember']
    })
  }
}

export async function getTodayPlan() {
  const today = todayKey()
  let plan = await db.daily.get(today)
  if (!plan) {
    const shuffled = [...MICRO_GOALS].sort(() => Math.random() - 0.5).slice(0, 3)
    plan = {
      date: today,
      goals: shuffled.map(g => ({ ...g, done: false }))
    }
    await db.daily.put(plan)
  }
  return plan
}

export async function toggleGoal(date, goalId) {
  const plan = await db.daily.get(date)
  if (!plan) return
  const before = plan.goals.find(g => g.id === goalId)?.done
  const goals = plan.goals.map(g =>
    g.id === goalId ? { ...g, done: !g.done } : g
  )
  await db.daily.put({ ...plan, goals })

  const profile = await db.profile.get(1)
  const allDone = goals.every(g => g.done)

  let sparks = profile.sparks
  let streak = profile.streak
  const today = todayKey()
  let lastActiveDate = profile.lastActiveDate

  // +2 искры за новую отметку (и -2 если снял)
  if (!before && goals.find(g => g.id === goalId)?.done) {
    sparks += 2
  } else if (before && !goals.find(g => g.id === goalId)?.done) {
    sparks = Math.max(0, sparks - 2)
  }

  if (allDone && lastActiveDate !== today) {
    sparks += 10
    streak += 1
    lastActiveDate = today
  }

  await db.profile.update(1, { sparks, streak, lastActiveDate })

  await db.history.add({
    date,
    completed: goals.filter(g => g.done).length,
    total: goals.length,
    allDone
  })
}

export async function spendSparks(cost, theme) {
  const profile = await db.profile.get(1)
  if (profile.sparks < cost) return false
  if (profile.unlockedThemes.includes(theme)) return false

  await db.profile.update(1, {
    sparks: profile.sparks - cost,
    theme,
    unlockedThemes: [...profile.unlockedThemes, theme]
  })
  return true
}

export async function setTheme(theme) {
  await db.profile.update(1, { theme })
}
