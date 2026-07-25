"use client"

import { useEffect, useState } from "react"
import { KanbanColumn } from "./kanban-column"
import type { Task } from "./task-card"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { getTodosByProject, updateTodoStatus } from "@/lib/api"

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

const COLUMN_IDS = new Set(["backlog", "inProgress", "review", "done"])

function mapStatusToColumn(status?: string): keyof TasksState {
  const upperStatus = status ? status.toUpperCase() : "BACKLOG"
  if (upperStatus === "DONE") return "done"
  if (upperStatus === "IN_PROGRESS") return "inProgress"
  if (upperStatus === "REVIEW") return "review"
  return "backlog"
}

function columnToStatus(column: keyof TasksState): string {
  if (column === "inProgress") return "IN_PROGRESS"
  if (column === "review") return "REVIEW"
  if (column === "done") return "DONE"
  return "BACKLOG"
}

function toTask(todo: any): Task {
  const categories = ["Frontend", "Backend", "Research", "Design", "Testing"] as const
  const category = categories.includes(todo.category) ? todo.category : "Frontend"
  return {
    id: String(todo.id),
    title: todo.title,
    category,
    subtasksDone: todo.completed ? 1 : 0,
    subtasksTotal: 1,
    dueDate: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    commentCount: 0,
    assignee: {
      name: todo.assigneeName || "Unassigned",
      avatar: "",
      initials: todo.assigneeName ? todo.assigneeName.substring(0, 2).toUpperCase() : "U",
    },
  }
}

export function KanbanBoard({
  refreshKey = 0,
  searchQuery = "",
  projectId,
}: {
  refreshKey?: number
  searchQuery?: string
  projectId?: number
}) {
  const [tasks, setTasks] = useState<TasksState>({
    backlog: [],
    inProgress: [],
    review: [],
    done: [],
  })
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  )

  // Load todos from backend
  useEffect(() => {
    async function loadTodos() {
      const userId = localStorage.getItem("userId")
      if (!userId) {
        console.log("User not logged in")
        return
      }

      // Wait until a project is selected so we don't briefly load the wrong list
      if (projectId == null) {
        setTasks({ backlog: [], inProgress: [], review: [], done: [] })
        return
      }

      setLoading(true)
      try {
        const data = await getTodosByProject(projectId)

        const formatted: TasksState = {
          backlog: [],
          inProgress: [],
          review: [],
          done: [],
        }

        if (Array.isArray(data)) {
          data.forEach((todo: any) => {
            const task = toTask(todo)
            formatted[mapStatusToColumn(todo.status)].push(task)
          })
        }

        setTasks(formatted)
      } catch (err) {
        console.error("Failed to load todos", err)
      } finally {
        setLoading(false)
      }
    }

    loadTodos()
  }, [refreshKey, projectId])

  const findColumnOfTask = (taskId: string, state: TasksState): keyof TasksState | null => {
    for (const colId of Object.keys(state) as (keyof TasksState)[]) {
      if (state[colId].some((t) => t.id === taskId)) return colId
    }
    return null
  }

  const handleDragStart = (event: DragStartEvent) => {
    const taskId = String(event.active.id)
    const found = Object.values(tasks).flat().find((t) => t.id === taskId) || null
    setActiveTask(found)
  }

  // Drag & Drop handler with target detection & rollback
  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = event
    if (!over) return

    const taskId = String(active.id)
    const overId = String(over.id)

    const sourceColumn = findColumnOfTask(taskId, tasks)
    if (!sourceColumn) return

    // Determine target column (column droppable id, or column containing hovered task)
    let newColumn: keyof TasksState | null = null
    if (COLUMN_IDS.has(overId)) {
      newColumn = overId as keyof TasksState
    } else {
      newColumn = findColumnOfTask(overId, tasks)
    }

    if (!newColumn || newColumn === sourceColumn) return

    const targetStatus = columnToStatus(newColumn)

    // Snapshot state for rollback if server request fails
    const previousTasks: TasksState = {
      backlog: [...tasks.backlog],
      inProgress: [...tasks.inProgress],
      review: [...tasks.review],
      done: [...tasks.done],
    }

    // Optimistic Update
    setTasks((prev) => {
      const movedTask = Object.values(prev)
        .flat()
        .find((task) => task.id === taskId)

      if (!movedTask) return prev

      const updated: TasksState = {
        backlog: prev.backlog.filter((t) => t.id !== taskId),
        inProgress: prev.inProgress.filter((t) => t.id !== taskId),
        review: prev.review.filter((t) => t.id !== taskId),
        done: prev.done.filter((t) => t.id !== taskId),
      }

      const moved = {
        ...movedTask,
        subtasksDone: targetStatus === "DONE" ? 1 : 0,
      }
      updated[newColumn!].push(moved)
      return updated
    })

    try {
      await updateTodoStatus(Number(taskId), targetStatus)
    } catch (err) {
      console.error("Failed to update status on server, rolling back UI", err)
      setTasks(previousTasks)
    }
  }

  const handleDeleteTask = (deletedId: string) => {
    setTasks((prev) => {
      const updated = { ...prev }
      for (const column in updated) {
        const colId = column as keyof TasksState
        updated[colId] = updated[colId].filter((t) => t.id !== deletedId)
      }
      return updated
    })
  }

  if (projectId == null) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
        Select or create a project to view tasks
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      {loading && (
        <div className="mb-3 text-xs text-muted-foreground">Loading tasks...</div>
      )}
      <div className="flex gap-4 overflow-x-auto pb-4 lg:gap-6 min-h-[420px]">
        {columns.map((column) => {
          const filteredTasks = tasks[column.id].filter((task) =>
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
              onDeleteTask={handleDeleteTask}
            />
          )
        })}
      </div>
      <DragOverlay>
        {activeTask ? (
          <div className="rounded-xl bg-card border border-primary p-4 shadow-xl opacity-90 cursor-grabbing w-[280px]">
            <h4 className="text-sm font-medium text-foreground">{activeTask.title}</h4>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
