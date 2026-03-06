"use client"

import { useEffect, useState } from "react"
import { KanbanColumn } from "./kanban-column"
import type { Task } from "./task-card"
import { DndContext, closestCorners } from "@dnd-kit/core"
import { getTodos } from "@/lib/api"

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

export function KanbanBoard() {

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
          category: "Research",
          subtasksDone: todo.completed ? 1 : 0,
          subtasksTotal: 1,
          dueDate: "No date",
          commentCount: 0,
          assignee: {
            name: "User",
            avatar: "",
            initials: "U",
          },
        }

        if (todo.completed) {
          formatted.done.push(task)
        } else {
          formatted.backlog.push(task)
        }

      })

      setTasks(formatted)
    }

    loadTodos()

  }, [])

  // Drag & Drop handler
  const handleDragEnd = (event: any) => {

    const { active, over } = event

    if (!over) return

    const taskId = active.id
    const newColumn = over.id as keyof TasksState

    setTasks((prev) => {

      const updated: TasksState = {
        backlog: [...prev.backlog],
        inProgress: [...prev.inProgress],
        review: [...prev.review],
        done: [...prev.done],
      }

      let movedTask: Task | undefined

      for (const column of Object.keys(updated) as (keyof TasksState)[]) {
        const index = updated[column].findIndex(task => task.id === taskId)

        if (index !== -1) {
          movedTask = updated[column][index]
          updated[column].splice(index, 1)
          break
        }
      }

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

        {columns.map((column) => (

          <KanbanColumn
            key={column.id}
            title={column.title}
            tasks={tasks[column.id]}
            columnId={column.id}
          />

        ))}

      </div>
    </DndContext>
  )
}