"use client"

import { useDroppable } from "@dnd-kit/core"
import { TaskCard, type Task } from "./task-card"

interface KanbanColumnProps {
  title: string
  count: number
  tasks: Task[]
  color: string
  columnId: string
  onDeleteTask?: (taskId: string) => void
}

export function KanbanColumn({ title, count, tasks, color, columnId, onDeleteTask }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: columnId,
  })

  return (
    <div className="flex flex-col min-w-[300px] max-w-[300px] lg:min-w-0 lg:max-w-none lg:flex-1 min-h-[400px]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${color}`} />
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-secondary text-xs font-medium text-muted-foreground">
            {count}
          </span>
        </div>
      </div>

      {/* Droppable area must have height so empty columns accept drops */}
      <div
        ref={setNodeRef}
        className="flex-1 space-y-3 pb-4 rounded-lg min-h-[320px] bg-muted/20 border border-transparent data-[over]:border-primary/40"
      >
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onDelete={onDeleteTask} />
        ))}
      </div>
    </div>
  )
}
