'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  subjects,
  chapters,
  tasks,
  studySessions,
  plannerSlots,
  timerSettings,
} from '@/lib/db/schema'
import { and, desc, eq, gte, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

// --- المواد --------------------------------------------------------------

export async function getSubjects() {
  const userId = await getUserId()
  return db
    .select()
    .from(subjects)
    .where(eq(subjects.userId, userId))
    .orderBy(subjects.createdAt)
}

export async function addSubject(name: string, color: string) {
  const userId = await getUserId()
  const trimmed = name.trim()
  if (!trimmed) throw new Error('اسم المادة مطلوب')
  await db.insert(subjects).values({ userId, name: trimmed, color })
  revalidatePath('/', 'layout')
}

export async function deleteSubject(id: number) {
  const userId = await getUserId()
  await db
    .delete(chapters)
    .where(and(eq(chapters.subjectId, id), eq(chapters.userId, userId)))
  await db
    .delete(subjects)
    .where(and(eq(subjects.id, id), eq(subjects.userId, userId)))
  revalidatePath('/', 'layout')
}

// --- الأبواب / الفصول -----------------------------------------------------

export async function getChapters() {
  const userId = await getUserId()
  return db
    .select()
    .from(chapters)
    .where(eq(chapters.userId, userId))
    .orderBy(chapters.createdAt)
}

export async function addChapter(subjectId: number, name: string) {
  const userId = await getUserId()
  const trimmed = name.trim()
  if (!trimmed) throw new Error('اسم الباب مطلوب')
  await db.insert(chapters).values({ userId, subjectId, name: trimmed })
  revalidatePath('/', 'layout')
}

export async function updateChapterStatus(id: number, status: string) {
  const userId = await getUserId()
  const allowed = ['not_started', 'in_progress', 'completed', 'reviewed']
  if (!allowed.includes(status)) throw new Error('حالة غير صالحة')
  const isDone = status === 'completed' || status === 'reviewed'
  await db
    .update(chapters)
    .set({ status, completedAt: isDone ? new Date() : null })
    .where(and(eq(chapters.id, id), eq(chapters.userId, userId)))
  revalidatePath('/', 'layout')
}

export async function deleteChapter(id: number) {
  const userId = await getUserId()
  await db
    .delete(chapters)
    .where(and(eq(chapters.id, id), eq(chapters.userId, userId)))
  revalidatePath('/', 'layout')
}

// --- المهام ----------------------------------------------------------------

export async function getTasks() {
  const userId = await getUserId()
  return db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, userId))
    .orderBy(desc(tasks.createdAt))
}

export async function addTask(input: {
  title: string
  priority: string
  subjectId: number | null
  dueDate: string | null
}) {
  const userId = await getUserId()
  const title = input.title.trim()
  if (!title) throw new Error('عنوان المهمة مطلوب')
  const allowed = ['high', 'medium', 'low']
  const priority = allowed.includes(input.priority) ? input.priority : 'medium'
  await db.insert(tasks).values({
    userId,
    title,
    priority,
    subjectId: input.subjectId,
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
  })
  revalidatePath('/', 'layout')
}

export async function toggleTask(id: number, completed: boolean) {
  const userId = await getUserId()
  await db
    .update(tasks)
    .set({ completed, completedAt: completed ? new Date() : null })
    .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
  revalidatePath('/', 'layout')
}

export async function deleteTask(id: number) {
  const userId = await getUserId()
  await db.delete(tasks).where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
  revalidatePath('/', 'layout')
}

// --- جلسات المذاكرة ---------------------------------------------------------

export async function logStudySession(
  durationMinutes: number,
  subjectId: number | null,
) {
  const userId = await getUserId()
  const mins = Math.floor(durationMinutes)
  if (!Number.isFinite(mins) || mins <= 0 || mins > 600) return
  await db.insert(studySessions).values({ userId, durationMinutes: mins, subjectId })
  revalidatePath('/', 'layout')
}

// --- الجدول الأسبوعي ---------------------------------------------------------

export async function getPlannerSlots() {
  const userId = await getUserId()
  return db
    .select()
    .from(plannerSlots)
    .where(eq(plannerSlots.userId, userId))
    .orderBy(plannerSlots.dayOfWeek, plannerSlots.startHour)
}

export async function addPlannerSlot(input: {
  subjectId: number | null
  dayOfWeek: number
  startHour: number
  endHour: number
  type: string
  note: string | null
}) {
  const userId = await getUserId()
  if (input.dayOfWeek < 0 || input.dayOfWeek > 6) throw new Error('يوم غير صالح')
  if (
    input.startHour < 0 ||
    input.startHour > 23 ||
    input.endHour <= input.startHour ||
    input.endHour > 24
  )
    throw new Error('وقت غير صالح')
  const type = input.type === 'lesson' ? 'lesson' : 'study'
  await db.insert(plannerSlots).values({
    userId,
    subjectId: input.subjectId,
    dayOfWeek: input.dayOfWeek,
    startHour: input.startHour,
    endHour: input.endHour,
    type,
    note: input.note?.trim() || null,
  })
  revalidatePath('/planner')
}

export async function deletePlannerSlot(id: number) {
  const userId = await getUserId()
  await db
    .delete(plannerSlots)
    .where(and(eq(plannerSlots.id, id), eq(plannerSlots.userId, userId)))
  revalidatePath('/planner')
}

// --- إعدادات المؤقت -----------------------------------------------------------

export async function getTimerSettings() {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(timerSettings)
    .where(eq(timerSettings.userId, userId))
  return (
    rows[0] ?? {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      sessionsBeforeLongBreak: 4,
    }
  )
}

export async function saveTimerSettings(input: {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  sessionsBeforeLongBreak: number
}) {
  const userId = await getUserId()
  const clamp = (v: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.floor(v) || min))
  const values = {
    focusMinutes: clamp(input.focusMinutes, 5, 120),
    shortBreakMinutes: clamp(input.shortBreakMinutes, 1, 60),
    longBreakMinutes: clamp(input.longBreakMinutes, 5, 90),
    sessionsBeforeLongBreak: clamp(input.sessionsBeforeLongBreak, 2, 10),
  }
  await db
    .insert(timerSettings)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: timerSettings.userId, set: values })
  revalidatePath('/timer')
}

// --- الإحصائيات ----------------------------------------------------------------

export async function getStats() {
  const userId = await getUserId()

  const since = new Date()
  since.setDate(since.getDate() - 6)
  since.setHours(0, 0, 0, 0)

  const [recentSessions, allTasks, allChapters, allSubjects, totals] =
    await Promise.all([
      db
        .select()
        .from(studySessions)
        .where(
          and(eq(studySessions.userId, userId), gte(studySessions.createdAt, since)),
        ),
      db.select().from(tasks).where(eq(tasks.userId, userId)),
      db.select().from(chapters).where(eq(chapters.userId, userId)),
      db.select().from(subjects).where(eq(subjects.userId, userId)),
      db
        .select({
          totalMinutes: sql<number>`coalesce(sum(${studySessions.durationMinutes}), 0)`,
          totalSessions: sql<number>`count(*)`,
        })
        .from(studySessions)
        .where(eq(studySessions.userId, userId)),
    ])

  return {
    recentSessions,
    tasks: allTasks,
    chapters: allChapters,
    subjects: allSubjects,
    totalMinutes: Number(totals[0]?.totalMinutes ?? 0),
    totalSessions: Number(totals[0]?.totalSessions ?? 0),
  }
}
