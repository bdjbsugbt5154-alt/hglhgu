import { pgTable, text, timestamp, boolean, serial, integer } from "drizzle-orm/pg-core"

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

// --- App tables ------------------------------------------------------------

// المواد الدراسية
export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  name: text("name").notNull(),
  color: text("color").notNull().default("#22c55e"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// أبواب / فصول كل مادة
// status: not_started | in_progress | completed | reviewed
export const chapters = pgTable("chapters", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  subjectId: integer("subjectId").notNull(),
  name: text("name").notNull(),
  status: text("status").notNull().default("not_started"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// المهام
// priority: high | medium | low
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  subjectId: integer("subjectId"),
  title: text("title").notNull(),
  priority: text("priority").notNull().default("medium"),
  dueDate: timestamp("dueDate"),
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// جلسات المذاكرة (بومودورو)
export const studySessions = pgTable("study_sessions", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  subjectId: integer("subjectId"),
  durationMinutes: integer("durationMinutes").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// خانات الجدول الأسبوعي
// dayOfWeek: 0 = السبت ... 6 = الجمعة
// type: lesson | study
export const plannerSlots = pgTable("planner_slots", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  subjectId: integer("subjectId"),
  dayOfWeek: integer("dayOfWeek").notNull(),
  startHour: integer("startHour").notNull(),
  endHour: integer("endHour").notNull(),
  type: text("type").notNull().default("study"),
  note: text("note"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

// إعدادات مؤقت البومودورو
export const timerSettings = pgTable("timer_settings", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull().unique(),
  focusMinutes: integer("focusMinutes").notNull().default(25),
  shortBreakMinutes: integer("shortBreakMinutes").notNull().default(5),
  longBreakMinutes: integer("longBreakMinutes").notNull().default(15),
  sessionsBeforeLongBreak: integer("sessionsBeforeLongBreak").notNull().default(4),
})
