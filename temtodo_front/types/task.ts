export type Task = {
  id: number
  title: string
  status: "BACKLOG" | "IN_PROGRESS" | "REVIEW" | "DONE"
  description?: string
}