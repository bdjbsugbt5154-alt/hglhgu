'use client'

import { useMemo, useState, useTransition } from 'react'
import { addTask, toggleTask, deleteTask } from '@/app/actions/study'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Trash2, CalendarClock } from 'lucide-react'
import { cn } from '@/lib/utils'

type Task = {
  id: number
  title: string
  priority: string
  subjectId: number | null
  dueDate: Date | null
  completed: boolean
}

type Subject = { id: number; name: string; color: string }

const priorityLabels: Record<string, string> = {
  high: 'عالية',
  medium: 'متوسطة',
  low: 'منخفضة',
}

const priorityClasses: Record<string, string> = {
  high: 'bg-destructive/15 text-destructive border-destructive/30',
  medium: 'bg-chart-3/15 text-chart-3 border-chart-3/30',
  low: 'bg-primary/15 text-primary border-primary/30',
}

export function TasksView({
  tasks,
  subjects,
}: {
  tasks: Task[]
  subjects: Subject[]
}) {
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const [filterSubject, setFilterSubject] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('open')

  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')
  const [subjectId, setSubjectId] = useState('none')
  const [dueDate, setDueDate] = useState('')

  const subjectById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects],
  )

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (filterStatus === 'open' && t.completed) return false
      if (filterStatus === 'done' && !t.completed) return false
      if (filterSubject !== 'all' && String(t.subjectId) !== filterSubject)
        return false
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false
      return true
    })
  }, [tasks, filterStatus, filterSubject, filterPriority])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    startTransition(async () => {
      await addTask({
        title,
        priority,
        subjectId: subjectId === 'none' ? null : Number(subjectId),
        dueDate: dueDate || null,
      })
      setTitle('')
      setPriority('medium')
      setSubjectId('none')
      setDueDate('')
      setOpen(false)
    })
  }

  return (
    <div className="mx-auto max-w-3xl flex flex-col gap-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">المهام</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {tasks.filter((t) => !t.completed).length} مهمة متبقية
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4" aria-hidden="true" />
              مهمة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة مهمة جديدة</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="task-title">عنوان المهمة</Label>
                <Input
                  id="task-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: حل ٢٠ مسألة تفاضل"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label>الأولوية</Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">عالية</SelectItem>
                      <SelectItem value="medium">متوسطة</SelectItem>
                      <SelectItem value="low">منخفضة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>المادة</Label>
                  <Select value={subjectId} onValueChange={setSubjectId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">بدون مادة</SelectItem>
                      {subjects.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="task-due">تاريخ التسليم (اختياري)</Label>
                <Input
                  id="task-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'جارٍ الإضافة...' : 'إضافة المهمة'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="flex flex-wrap gap-3">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open">غير منجزة</SelectItem>
            <SelectItem value="done">منجزة</SelectItem>
            <SelectItem value="all">الكل</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterSubject} onValueChange={setFilterSubject}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل المواد</SelectItem>
            {subjects.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل الأولويات</SelectItem>
            <SelectItem value="high">عالية</SelectItem>
            <SelectItem value="medium">متوسطة</SelectItem>
            <SelectItem value="low">منخفضة</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-muted-foreground text-sm">
            لا توجد مهام هنا. أضف مهمة جديدة وابدأ!
          </Card>
        )}
        {filtered.map((task) => {
          const subject = task.subjectId ? subjectById.get(task.subjectId) : null
          return (
            <Card
              key={task.id}
              className={cn(
                'flex flex-row items-center gap-3 p-4',
                task.completed && 'opacity-60',
              )}
            >
              <Checkbox
                checked={task.completed}
                onCheckedChange={(checked) =>
                  startTransition(() => toggleTask(task.id, checked === true))
                }
                aria-label={`إنجاز مهمة ${task.title}`}
              />
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'text-sm font-medium text-foreground truncate',
                    task.completed && 'line-through',
                  )}
                >
                  {task.title}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={priorityClasses[task.priority]}
                  >
                    {priorityLabels[task.priority]}
                  </Badge>
                  {subject && (
                    <Badge
                      variant="outline"
                      style={{
                        color: subject.color,
                        borderColor: `${subject.color}55`,
                        backgroundColor: `${subject.color}1a`,
                      }}
                    >
                      {subject.name}
                    </Badge>
                  )}
                  {task.dueDate && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarClock className="size-3.5" aria-hidden="true" />
                      {new Date(task.dueDate).toLocaleDateString('ar-EG', {
                        day: 'numeric',
                        month: 'long',
                      })}
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => startTransition(() => deleteTask(task.id))}
                aria-label={`حذف مهمة ${task.title}`}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
