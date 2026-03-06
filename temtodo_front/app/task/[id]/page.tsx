"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit2,
  FileText,
  Image as ImageIcon,
  Link2,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Plus,
  Send,
  Tag,
  Trash2,
  User,
  CheckCircle2,
  Circle,
  Download,
  GitCommit,
  UserPlus,
  Flag,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const categoryColors: Record<string, { bg: string; text: string }> = {
  Frontend: { bg: "bg-blue-500/20", text: "text-blue-400" },
  Backend: { bg: "bg-orange-500/20", text: "text-orange-400" },
  Research: { bg: "bg-emerald-500/20", text: "text-emerald-400" },
  Design: { bg: "bg-pink-500/20", text: "text-pink-400" },
  Testing: { bg: "bg-yellow-500/20", text: "text-yellow-400" },
}

const priorityColors: Record<string, { bg: string; text: string }> = {
  High: { bg: "bg-red-500/20", text: "text-red-400" },
  Medium: { bg: "bg-amber-500/20", text: "text-amber-400" },
  Low: { bg: "bg-emerald-500/20", text: "text-emerald-400" },
}

const mockTask = {
  id: "4",
  title: "Implement user authentication module",
  description:
    "Build a complete user authentication system including login, registration, password reset, and session management. The system should support OAuth providers (Google, GitHub) and implement proper security measures including rate limiting and CSRF protection.",
  category: "Backend" as const,
  priority: "High" as const,
  status: "In Progress",
  dueDate: "2024-03-12",
  createdAt: "2024-03-01",
  assignee: { name: "James Lee", avatar: "", initials: "JL" },
  reporter: { name: "Sarah Chen", avatar: "", initials: "SC" },
  subtasks: [
    { id: "s1", title: "Set up authentication database schema", completed: true },
    { id: "s2", title: "Implement JWT token generation", completed: true },
    { id: "s3", title: "Create login API endpoint", completed: true },
    { id: "s4", title: "Create registration API endpoint", completed: true },
    { id: "s5", title: "Implement password reset flow", completed: true },
    { id: "s6", title: "Add OAuth Google provider", completed: false },
    { id: "s7", title: "Add OAuth GitHub provider", completed: false },
    { id: "s8", title: "Implement rate limiting", completed: false },
  ],
  attachments: [
    { id: "a1", name: "auth-flow-diagram.png", type: "image", size: "245 KB", uploadedBy: "James Lee", uploadedAt: "Mar 2" },
    { id: "a2", name: "api-documentation.pdf", type: "document", size: "1.2 MB", uploadedBy: "Sarah Chen", uploadedAt: "Mar 3" },
    { id: "a3", name: "security-requirements.docx", type: "document", size: "89 KB", uploadedBy: "Alex Kim", uploadedAt: "Mar 5" },
  ],
  comments: [
    {
      id: "c1",
      author: { name: "Sarah Chen", avatar: "", initials: "SC" },
      content: "Great progress on this! The JWT implementation looks solid. Just make sure we're using RS256 for token signing.",
      timestamp: "Mar 5, 2024 at 10:30 AM",
    },
    {
      id: "c2",
      author: { name: "Alex Kim", avatar: "", initials: "AK" },
      content: "I've reviewed the security requirements doc. We should also consider adding 2FA support in a future iteration.",
      timestamp: "Mar 6, 2024 at 2:15 PM",
    },
    {
      id: "c3",
      author: { name: "James Lee", avatar: "", initials: "JL" },
      content: "Thanks for the feedback! I'll update the JWT signing algorithm. 2FA is noted for phase 2.",
      timestamp: "Mar 6, 2024 at 4:45 PM",
    },
  ],
  activity: [
    { id: "act1", type: "created", user: "Sarah Chen", timestamp: "Mar 1, 2024 at 9:00 AM" },
    { id: "act2", type: "assigned", user: "Sarah Chen", target: "James Lee", timestamp: "Mar 1, 2024 at 9:05 AM" },
    { id: "act3", type: "status", user: "James Lee", from: "Backlog", to: "In Progress", timestamp: "Mar 2, 2024 at 10:00 AM" },
    { id: "act4", type: "attachment", user: "James Lee", target: "auth-flow-diagram.png", timestamp: "Mar 2, 2024 at 11:30 AM" },
    { id: "act5", type: "subtask", user: "James Lee", target: "Set up authentication database schema", timestamp: "Mar 3, 2024 at 3:00 PM" },
    { id: "act6", type: "comment", user: "Sarah Chen", timestamp: "Mar 5, 2024 at 10:30 AM" },
    { id: "act7", type: "subtask", user: "James Lee", target: "Implement password reset flow", timestamp: "Mar 7, 2024 at 5:00 PM" },
  ],
}

function SubtaskItem({ subtask, onToggle }: { subtask: { id: string; title: string; completed: boolean }; onToggle: () => void }) {
  return (
    <div className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-secondary/50 transition-colors group">
      <Checkbox
        id={subtask.id}
        checked={subtask.completed}
        onCheckedChange={onToggle}
        className="border-muted-foreground data-[state=checked]:bg-primary data-[state=checked]:border-primary"
      />
      <label
        htmlFor={subtask.id}
        className={`flex-1 text-sm cursor-pointer ${subtask.completed ? "text-muted-foreground line-through" : "text-foreground"}`}
      >
        {subtask.title}
      </label>
      <Button variant="ghost" size="icon" className="w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity">
        <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
      </Button>
    </div>
  )
}

function AttachmentItem({ attachment }: { attachment: { id: string; name: string; type: string; size: string; uploadedBy: string; uploadedAt: string } }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors group">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        {attachment.type === "image" ? (
          <ImageIcon className="w-5 h-5 text-primary" />
        ) : (
          <FileText className="w-5 h-5 text-primary" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{attachment.name}</p>
        <p className="text-xs text-muted-foreground">
          {attachment.size} · Uploaded by {attachment.uploadedBy} on {attachment.uploadedAt}
        </p>
      </div>
      <Button variant="ghost" size="icon" className="w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity">
        <Download className="w-4 h-4 text-muted-foreground" />
      </Button>
    </div>
  )
}

function CommentItem({ comment }: { comment: { id: string; author: { name: string; avatar: string; initials: string }; content: string; timestamp: string } }) {
  return (
    <div className="flex gap-3">
      <Avatar className="w-8 h-8 shrink-0">
        <AvatarImage src={comment.author.avatar} alt={comment.author.name} />
        <AvatarFallback className="text-xs bg-primary text-primary-foreground">{comment.author.initials}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-foreground">{comment.author.name}</span>
          <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{comment.content}</p>
      </div>
    </div>
  )
}

function ActivityItem({ activity }: { activity: { id: string; type: string; user: string; target?: string; from?: string; to?: string; timestamp: string } }) {
  const getActivityContent = () => {
    switch (activity.type) {
      case "created":
        return <><span className="font-medium text-foreground">{activity.user}</span> created this task</>
      case "assigned":
        return <><span className="font-medium text-foreground">{activity.user}</span> assigned <span className="font-medium text-foreground">{activity.target}</span> to this task</>
      case "status":
        return <><span className="font-medium text-foreground">{activity.user}</span> moved from <span className="text-foreground">{activity.from}</span> to <span className="text-foreground">{activity.to}</span></>
      case "attachment":
        return <><span className="font-medium text-foreground">{activity.user}</span> attached <span className="text-foreground">{activity.target}</span></>
      case "subtask":
        return <><span className="font-medium text-foreground">{activity.user}</span> completed subtask <span className="text-foreground">{activity.target}</span></>
      case "comment":
        return <><span className="font-medium text-foreground">{activity.user}</span> added a comment</>
      default:
        return null
    }
  }

  const getActivityIcon = () => {
    switch (activity.type) {
      case "created":
        return <Plus className="w-3.5 h-3.5" />
      case "assigned":
        return <UserPlus className="w-3.5 h-3.5" />
      case "status":
        return <GitCommit className="w-3.5 h-3.5" />
      case "attachment":
        return <Paperclip className="w-3.5 h-3.5" />
      case "subtask":
        return <CheckCircle2 className="w-3.5 h-3.5" />
      case "comment":
        return <MessageSquare className="w-3.5 h-3.5" />
      default:
        return <Circle className="w-3.5 h-3.5" />
    }
  }

  return (
    <div className="flex gap-3 py-2">
      <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0 text-muted-foreground">
        {getActivityIcon()}
      </div>
      <div className="flex-1 pt-1">
        <p className="text-sm text-muted-foreground">{getActivityContent()}</p>
        <p className="text-xs text-muted-foreground/70 mt-0.5">{activity.timestamp}</p>
      </div>
    </div>
  )
}

export default function TaskDetailPage() {
  const [subtasks, setSubtasks] = useState(mockTask.subtasks)
  const [newComment, setNewComment] = useState("")
  const [newSubtask, setNewSubtask] = useState("")
  const [showAddSubtask, setShowAddSubtask] = useState(false)

  const completedSubtasks = subtasks.filter((s) => s.completed).length
  const progress = (completedSubtasks / subtasks.length) * 100
  const colors = categoryColors[mockTask.category]
  const priorityColor = priorityColors[mockTask.priority]

  const toggleSubtask = (id: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    )
  }

  const addSubtask = () => {
    if (newSubtask.trim()) {
      setSubtasks((prev) => [...prev, { id: `s${Date.now()}`, title: newSubtask.trim(), completed: false }])
      setNewSubtask("")
      setShowAddSubtask(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="w-9 h-9">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors.bg} ${colors.text}`}>
                    {mockTask.category}
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${priorityColor.bg} ${priorityColor.text}`}>
                    <Flag className="w-3 h-3 mr-1" />
                    {mockTask.priority}
                  </span>
                </div>
                <h1 className="text-xl font-semibold text-foreground">{mockTask.title}</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Edit2 className="w-4 h-4 mr-2" />
                Edit
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="w-9 h-9">
                    <MoreHorizontal className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem>
                    <Link2 className="w-4 h-4 mr-2" />
                    Copy link
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Tag className="w-4 h-4 mr-2" />
                    Add label
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-400">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete task
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <section className="rounded-xl bg-card border border-border p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                Description
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{mockTask.description}</p>
            </section>

            {/* Subtasks */}
            <section className="rounded-xl bg-card border border-border p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  Subtasks
                  <span className="text-xs text-muted-foreground font-normal">
                    ({completedSubtasks}/{subtasks.length})
                  </span>
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setShowAddSubtask(true)}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>
              <div className="mb-4">
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                {subtasks.map((subtask) => (
                  <SubtaskItem key={subtask.id} subtask={subtask} onToggle={() => toggleSubtask(subtask.id)} />
                ))}
                {showAddSubtask && (
                  <div className="flex items-center gap-2 py-2 px-3">
                    <Circle className="w-4 h-4 text-muted-foreground" />
                    <Input
                      autoFocus
                      placeholder="Add subtask..."
                      value={newSubtask}
                      onChange={(e) => setNewSubtask(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addSubtask()}
                      className="flex-1 h-8 text-sm bg-transparent border-0 focus-visible:ring-0 p-0"
                    />
                    <Button size="sm" variant="ghost" onClick={addSubtask}>
                      Add
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowAddSubtask(false)}>
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </section>

            {/* Attachments */}
            <section className="rounded-xl bg-card border border-border p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-muted-foreground" />
                  Attachments
                  <span className="text-xs text-muted-foreground font-normal">({mockTask.attachments.length})</span>
                </h2>
                <Button variant="ghost" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {mockTask.attachments.map((attachment) => (
                  <AttachmentItem key={attachment.id} attachment={attachment} />
                ))}
              </div>
            </section>

            {/* Comments */}
            <section className="rounded-xl bg-card border border-border p-5">
              <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-muted-foreground" />
                Comments
                <span className="text-xs text-muted-foreground font-normal">({mockTask.comments.length})</span>
              </h2>
              <div className="space-y-4 mb-4">
                {mockTask.comments.map((comment) => (
                  <CommentItem key={comment.id} comment={comment} />
                ))}
              </div>
              <div className="flex gap-3 pt-4 border-t border-border">
                <Avatar className="w-8 h-8 shrink-0">
                  <AvatarFallback className="text-xs bg-primary text-primary-foreground">ME</AvatarFallback>
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <Input
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1 bg-secondary/50 border-0"
                  />
                  <Button size="icon" className="shrink-0">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Task Info */}
            <section className="rounded-xl bg-card border border-border p-5">
              <h2 className="text-sm font-semibold text-foreground mb-4">Details</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Select defaultValue="in-progress">
                    <SelectTrigger className="w-32 h-8 text-xs bg-secondary/50 border-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="backlog">Backlog</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="review">Review</SelectItem>
                      <SelectItem value="done">Done</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Assignee</span>
                  <div className="flex items-center gap-2">
                    <Avatar className="w-6 h-6">
                      <AvatarImage src={mockTask.assignee.avatar} alt={mockTask.assignee.name} />
                      <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">
                        {mockTask.assignee.initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-foreground">{mockTask.assignee.name}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Reporter</span>
                  <div className="flex items-center gap-2">
                    <Avatar className="w-6 h-6">
                      <AvatarImage src={mockTask.reporter.avatar} alt={mockTask.reporter.name} />
                      <AvatarFallback className="text-[10px] bg-blue-500 text-white">
                        {mockTask.reporter.initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-foreground">{mockTask.reporter.name}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Due date</span>
                  <div className="flex items-center gap-1.5 text-sm text-foreground">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>Mar 12, 2024</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Created</span>
                  <div className="flex items-center gap-1.5 text-sm text-foreground">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>Mar 1, 2024</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Activity Timeline */}
            <section className="rounded-xl bg-card border border-border p-5">
              <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                Activity
              </h2>
              <div className="space-y-1 relative">
                <div className="absolute left-[13px] top-4 bottom-4 w-px bg-border" />
                {mockTask.activity.map((item) => (
                  <ActivityItem key={item.id} activity={item} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
