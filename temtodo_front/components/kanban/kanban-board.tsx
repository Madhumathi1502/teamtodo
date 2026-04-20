"use client"

import { useEffect, useState } from "react"
import { KanbanColumn } from "./kanban-column"
import type { Task } from "./task-card"
import { DndContext, closestCorners } from "@dnd-kit/core"
import { getTodos } from "@/lib/api"
import { updateTodoStatus } from "@/lib/api"

type TasksState = {
  backlog: Task[]
  inProgress: Task[]
  review: Task[]
  done: Task[]
}

const columns: { id: keyof TasksState; title: string; color: string }[] = [
  { id: "backlog", title: "Backlog", color: "bg-gray-400" },
  { id: "inProgress", title: "In Progress", color: "bg-blue-500" },
  { id: "review", title: "Review", color: "bg-amber-500" },
  { id: "done", title: "Done", color: "bg-emerald-500" },
]

export function KanbanBoard({ refreshKey = 0, searchQuery = "" }: { refreshKey?: number, searchQuery?: string }) {

  const [tasks, setTasks] = useState<TasksState>({
    backlog: [],
    inProgress: [],
    review: [],
    done: [],
  })

  // Load todos from backend
  useEffect(() => {

    async function loadTodos() {

      const userId = localStorage.getItem("userId")

      if (!userId) {
        console.log("User not logged in")
        return
      }

      const data = await getTodos(Number(userId))

      const formatted: TasksState = {
        backlog: [],
        inProgress: [],
        review: [],
        done: [],
      }

      data.forEach((todo: any) => {

        const task: Task = {
          id: String(todo.id),
          title: todo.title,
          category: (todo.category || ["Frontend", "Backend", "Research", "Design", "Testing"][Math.floor(Math.random() * 5)]) as any,
          subtasksDone: todo.completed ? 1 : 0,
          subtasksTotal: Math.floor(Math.random() * 3) + 1,
          dueDate: new Date(Date.now() + Math.random() * 10000000000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          commentCount: Math.floor(Math.random() * 8),
          assignee: {
            name: todo.assigneeName || "Unassigned",
            avatar: "",
            initials: todo.assigneeName ? todo.assigneeName.substring(0, 2).toUpperCase() : ["MK", "JD", "AR", "SL"][Math.floor(Math.random() * 4)],
          },
        }

        if (todo.status === 'DONE') {
          formatted.done.push(task)
        } else if (todo.status === 'IN_PROGRESS') {
          formatted.inProgress.push(task)
        } else if (todo.status === 'REVIEW') {
          formatted.review.push(task)
        } else {
          formatted.backlog.push(task)
        }

      })

      setTasks(formatted)
    }

    loadTodos()

  }, [refreshKey])

  // Drag & Drop handler
  const handleDragEnd = async (event: any) => {

  const { active, over } = event

  if (!over) return

  const taskId = active.id
  const newColumn = over.id as keyof TasksState

  let targetStatus = "BACKLOG";
  if (newColumn === "inProgress") targetStatus = "IN_PROGRESS";
  else if (newColumn === "review") targetStatus = "REVIEW";
  else if (newColumn === "done") targetStatus = "DONE";

  await updateTodoStatus(Number(taskId), targetStatus)

  setTasks((prev) => {

    const updated = { ...prev }

    for (const column in updated) {
      const colId = column as keyof TasksState;
      updated[colId] = updated[colId].filter(
        (task) => task.id !== taskId
      )
    }

    const movedTask = Object.values(prev)
      .flat()
      .find((task) => task.id === taskId)

    if (movedTask) {
      updated[newColumn].push(movedTask)
    }

    return updated
  })
}
  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 lg:gap-6">

        {columns.map((column) => {
          const filteredTasks = tasks[column.id].filter(task =>
             task.title.toLowerCase().includes(searchQuery.toLowerCase())
          )
          
          return (
          <KanbanColumn
            key={column.id}
            title={column.title}
            tasks={filteredTasks}
            columnId={column.id}
            color={column.color}
            count={filteredTasks.length}
          />
        )})}

      </div>
    </DndContext>
  )
}