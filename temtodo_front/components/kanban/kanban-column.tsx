"use client"

import { useDroppable } from "@dnd-kit/core"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TaskCard, type Task } from "./task-card"

interface KanbanColumnProps {
  title: string
  count: number
  tasks: Task[]
  color: string
  columnId: string
}

export function KanbanColumn({ title, count, tasks, color, columnId }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: columnId,
  })

  return (
    <div ref={setNodeRef} className="flex flex-col min-w-[300px] max-w-[300px] lg:min-w-0 lg:max-w-none lg:flex-1">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${color}`} />
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-secondary text-xs font-medium text-muted-foreground">
            {count}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-3 pb-4">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}

        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground hover:bg-secondary border border-dashed border-border"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm">Create New Task</span>
        </Button>
      </div>
    </div>
  )
}
