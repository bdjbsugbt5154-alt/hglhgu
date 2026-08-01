import { getTasks, getSubjects } from '@/app/actions/study'
import { TasksView } from '@/components/tasks-view'

export const metadata = { title: 'المهام — مذاكرتي' }

export default async function TasksPage() {
  const [tasks, subjects] = await Promise.all([getTasks(), getSubjects()])
  return <TasksView tasks={tasks} subjects={subjects} />
}
