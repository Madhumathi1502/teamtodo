"use client"

import { useDraggable } from "@dnd-kit/core"
import { MessageSquare, Calendar, Trash2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { deleteTodo } from "@/lib/api"

export interface Task {
  id: string
  title: string
  category: "Frontend" | "Backend" | "Research" | "Design" | "Testing"
  subtasksDone: number
  subtasksTotal: number
  dueDate: string
  commentCount: number
  assignee: {
    name: string
    avatar: string
    initials: string
  }
  onDelete?: (id: string) => void
}

const categoryColors: Record<string, { bg: string; text: string }> = {
  Frontend: { bg: "bg-blue-500/20", text: "text-blue-400" },
  Backend: { bg: "bg-orange-500/20", text: "text-orange-400" },
  Research: { bg: "bg-emerald-500/20", text: "text-emerald-400" },
  Design: { bg: "bg-pink-500/20", text: "text-pink-400" },
  Testing: { bg: "bg-yellow-500/20", text: "text-yellow-400" },
}

export function TaskCard({ task, onDelete }: { task: Task; onDelete?: (id: string) => void }) {

  const { attributes, listeners, setNodeRef, transform } =
    useDraggable({
      id: task.id,
    })

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
  }

  const progress = (task.subtasksDone / task.subtasksTotal) * 100
  const colors = categoryColors[task.category] || categoryColors.Frontend

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    try {
      await deleteTodo(Number(task.id))
      if (onDelete) onDelete(task.id)
    } catch (err) {
      console.error("Failed to delete task", err)
    }
  }

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={style}
      className="group rounded-xl bg-card border border-border p-4 hover:border-primary/50 transition-all cursor-grab hover:shadow-lg hover:shadow-primary/5 relative"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h4 className="text-sm font-medium text-foreground leading-tight">
          {task.title}
        </h4>
        <button
          onClick={handleDelete}
          onPointerDown={(e) => e.stopPropagation()}
          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 transition-opacity p-1"
          title="Delete task"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mb-3">
        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${colors.bg} ${colors.text}`}>
          {task.category}
        </span>
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
          <span>Subtasks</span>
          <span>{task.subtasksDone}/{task.subtasksTotal}</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{task.dueDate}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{task.commentCount}</span>
          </div>
        </div>

        <Avatar className="w-6 h-6">
          <AvatarImage src={task.assignee.avatar} alt={task.assignee.name} />
          <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">
            {task.assignee.initials}
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  )
}