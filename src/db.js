import Dexie from 'dexie'

export const db = new Dexie('SparkDailyDB')

db.version(2).stores({
  daily: 'date',
  profile: 'id',
  history: 'date',
  customGoals: '++id'
})

export const DEFAULT_GOALS = [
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

export const ACHIEVEMENTS = [
  { code: 'first_spark', label: 'Первая искра', desc: 'Закрыть первую микро-цель' },
  { code: 'first_day', label: 'День закрыт', desc: 'Выполнить все 3 цели за день' },
  { code: 'streak_3', label: '3 дня подряд', desc: 'Стрик 3 дня' },
  { code: 'streak_7', label: 'Неделя огня', desc: 'Стрик 7 дней' },
  { code: 'streak_30', label: 'Месяц дисциплины', desc: 'Стрик 30 дней' },
  { code: 'sparks_100', label: 'Сотня искр', desc: 'Накопить 100 искр' },
  { code: 'sparks_500', label: 'Костёр', desc: 'Накопить 500 искр' },
  { code: 'theme_buyer', label: 'Коллекционер тем', desc: 'Купить любую тему' },
  { code: 'custom_goal', label: 'Своя цель', desc: 'Добавить собственную микро-цель' },
  { code: 'perfect_week', label: 'Идеальная неделя', desc: '7 дней подряд закрывать все 3 цели' }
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
      totalSparks: 0,
      streak: 0,
      perfectStreak: 0,
      lastActiveDate: null,
      lastPerfectDate: null,
      theme: 'ember',
      unlockedThemes: ['ember'],
      achievements: [],
      reminderTime: null,
      lastReminderDate: null
    })
  }
}

export async function getTodayPlan() {
  const today = todayKey()
  let plan = await db.daily.get(today)
  if (!plan) {
    const custom = await db.customGoals.toArray()
    const pool = [...DEFAULT_GOALS, ...custom]
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3)
    plan = {
      date: today,
      goals: shuffled.map(g => ({ ...g, done: false }))
    }
    await db.daily.put(plan)
  }
  return plan
}

export async function addCustomGoal(label, emoji) {
  if (!label.trim()) return
  const id = 'custom_' + Date.now()
  await db.customGoals.add({ id, label: label.trim(), emoji: emoji || '⭐' })
  await addAchievement('custom_goal')
}

export async function deleteCustomGoal(id) {
  await db.customGoals.delete(id)
}

async function upsertHistory(date, completed, total, allDone) {
  const existing = await db.history.get(date)
  if (existing) {
    await db.history.put({
      ...existing,
      completed,
      total,
      allDone,
      sparksEarned: allDone ? 16 : completed * 2
    })
  } else {
    await db.history.put({
      date,
      completed,
      total,
      allDone,
      sparksEarned: allDone ? 16 : completed * 2
    })
  }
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
  const today = todayKey()

  let sparks = profile.sparks
  let totalSparks = profile.totalSparks || 0
  let streak = profile.streak
  let perfectStreak = profile.perfectStreak || 0
  let lastActiveDate = profile.lastActiveDate
  let lastPerfectDate = profile.lastPerfectDate

  const nowDone = goals.find(g => g.id === goalId)?.done

  if (!before && nowDone) {
    sparks += 2
    totalSparks += 2
    await addAchievement('first_spark')
  } else if (before && !nowDone) {
    sparks = Math.max(0, sparks - 2)
    totalSparks = Math.max(0, totalSparks - 2)
  }

  if (allDone && lastPerfectDate !== today) {
    sparks += 10
    totalSparks += 10
    streak += 1
    lastActiveDate = today
    perfectStreak += 1
    lastPerfectDate = today
    await addAchievement('first_day')
    if (streak >= 3) await addAchievement('streak_3')
    if (streak >= 7) await addAchievement('streak_7')
    if (streak >= 30) await addAchievement('streak_30')
    if (perfectStreak >= 7) await addAchievement('perfect_week')
  }

  if (totalSparks >= 100) await addAchievement('sparks_100')
  if (totalSparks >= 500) await addAchievement('sparks_500')

  await db.profile.update(1, {
    sparks,
    totalSparks,
    streak,
    perfectStreak,
    lastActiveDate,
    lastPerfectDate
  })

  await upsertHistory(date, goals.filter(g => g.done).length, goals.length, allDone)
}

export async function addAchievement(code) {
  const profile = await db.profile.get(1)
  if (!profile) return
  if (!profile.achievements.includes(code)) {
    await db.profile.update(1, {
      achievements: [...profile.achievements, code]
    })
  }
}

export async function spendSparks(cost, theme) {
  const profile = await db.profile.get(1)
  if (profile.sparks < cost) return false
  if (profile.unlockedThemes.includes(theme)) return false

  const achievements = [...profile.achievements]
  if (!achievements.includes('theme_buyer')) achievements.push('theme_buyer')

  await db.profile.update(1, {
    sparks: profile.sparks - cost,
    theme,
    unlockedThemes: [...profile.unlockedThemes, theme],
    achievements
  })
  return true
}

export async function setTheme(theme) {
  await db.profile.update(1, { theme })
}

export async function setReminderTime(time) {
  await db.profile.update(1, { reminderTime: time })
}

export function streakBadge(streak) {
  if (streak >= 30) return '🔥 Феникс'
  if (streak >= 14) return '🔥 Костёр'
  if (streak >= 7) return '🔥 Пламя'
  if (streak >= 3) return '✨ Искра'
  return '🌱 Росток'
}
