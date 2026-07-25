"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Bell, Search, Plus, ChevronDown, Menu, Briefcase, FolderPlus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { createTodo, getUser, getUserProjects, createProject, getProjectMembers } from "@/lib/api"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"

interface NavbarProps {
  onMenuToggle?: () => void
  onTaskAdded?: () => void
  onSearchChange?: (query: string) => void
  activeProjectId?: number
  onProjectChange?: (projectId: number) => void
}

export function Navbar({
  onMenuToggle,
  onTaskAdded,
  onSearchChange,
  activeProjectId,
  onProjectChange,
}: NavbarProps) {
  const router = useRouter()
  const [openTaskModal, setOpenTaskModal] = useState(false)
  const [openProjectModal, setOpenProjectModal] = useState(false)
  
  // Task form state
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("Frontend")
  const [assignedToId, setAssignedToId] = useState<string>("")
  const [loadingTask, setLoadingTask] = useState(false)

  // Project form state
  const [projectName, setProjectName] = useState("")
  const [projectDesc, setProjectDesc] = useState("")
  const [loadingProject, setLoadingProject] = useState(false)

  // Data state
  const [user, setUser] = useState<{ id: number; name: string; email: string } | null>(null)
  const [projects, setProjects] = useState<any[]>([])
  const [currentProject, setCurrentProject] = useState<any>(null)
  const [projectMembers, setProjectMembers] = useState<any[]>([])

  useEffect(() => {
    const userIdStr = localStorage.getItem("userId")
    if (!userIdStr) return

    const uId = Number(userIdStr)

    // Load User
    getUser(uId).then(setUser).catch(console.error)

    // Load User Projects (only on mount / user change — not on every project switch)
    loadProjects(uId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync current project when parent changes activeProjectId (e.g. chat channel switch)
  useEffect(() => {
    if (!activeProjectId || projects.length === 0) return
    const selected = projects.find((p: any) => p.id === activeProjectId)
    if (selected && currentProject?.id !== selected.id) {
      setCurrentProject(selected)
      localStorage.setItem("selectedProjectId", String(selected.id))
      fetchMembers(selected.id)
    }
  }, [activeProjectId, projects, currentProject?.id])

  const loadProjects = async (userId: number) => {
    try {
      let list = await getUserProjects(userId)
      if (!Array.isArray(list) || list.length === 0) {
        // Auto-create initial project if none exists
        const defaultProj = await createProject(userId, "Default Workspace", "Primary project workspace")
        list = [defaultProj]
      }
      setProjects(list)

      const storedId = localStorage.getItem("selectedProjectId")
      let selected = list.find((p: any) => p.id === activeProjectId)
      if (!selected && storedId) {
        selected = list.find((p: any) => p.id === Number(storedId))
      }
      if (!selected) {
        selected = list[0]
      }

      if (selected) {
        setCurrentProject(selected)
        localStorage.setItem("selectedProjectId", String(selected.id))
        // Only notify parent when selection actually needs to be set
        if (activeProjectId !== selected.id) {
          onProjectChange?.(selected.id)
        }
        fetchMembers(selected.id)
      }
    } catch (err) {
      console.error("Failed to load projects", err)
    }
  }

  const fetchMembers = async (projId: number) => {
    try {
      const members = await getProjectMembers(projId)
      setProjectMembers(members || [])
    } catch (e) {
      setProjectMembers([])
    }
  }

  const handleSelectProject = (proj: any) => {
    setCurrentProject(proj)
    localStorage.setItem("selectedProjectId", String(proj.id))
    onProjectChange?.(proj.id)
    fetchMembers(proj.id)
  }

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!projectName.trim() || !user) return

    try {
      setLoadingProject(true)
      const newProj = await createProject(user.id, projectName, projectDesc)
      setOpenProjectModal(false)
      setProjectName("")
      setProjectDesc("")
      
      const updatedList = [...projects, newProj]
      setProjects(updatedList)
      handleSelectProject(newProj)
    } catch (err) {
      console.error(err)
      alert("Failed to create project")
    } finally {
      setLoadingProject(false)
    }
  }

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !user) return

    const projId = currentProject?.id || activeProjectId
    if (!projId) {
      alert("Please select a project first")
      return
    }

    try {
      setLoadingTask(true)
      await createTodo(
        user.id,
        title,
        description,
        projId,
        category,
        assignedToId ? Number(assignedToId) : undefined
      )
      setOpenTaskModal(false)
      setTitle("")
      setDescription("")
      setCategory("Frontend")
      setAssignedToId("")
      onTaskAdded?.()
    } catch (error) {
      console.error(error)
      alert("Failed to create task")
    } finally {
      setLoadingTask(false)
    }
  }

  return (
    <header className="flex items-center justify-between h-16 px-4 lg:px-6 border-b border-border bg-background">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuToggle}
        >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Project Switcher Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2 border-border bg-card hover:bg-accent text-foreground font-medium px-3 py-1.5 h-9">
              <Briefcase className="w-4 h-4 text-primary" />
              <span className="max-w-[140px] truncate sm:max-w-[200px]">
                {currentProject ? currentProject.name : "Select Project"}
              </span>
              <ChevronDown className="w-4 h-4 text-muted-foreground ml-1 opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">
              My Projects
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {projects.map((proj) => (
              <DropdownMenuItem
                key={proj.id}
                onClick={() => handleSelectProject(proj)}
                className="flex items-center justify-between cursor-pointer"
              >
                <span className="truncate">{proj.name}</span>
                {currentProject?.id === proj.id && (
                  <span className="w-2 h-2 rounded-full bg-primary" />
                )}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setOpenProjectModal(true)}
              className="flex items-center gap-2 text-primary font-medium cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create New Project</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks in project..."
            className="w-[200px] lg:w-[320px] pl-10 bg-secondary border-border focus-visible:ring-primary h-9 text-sm"
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        {/* Create Task Dialog */}
        <Dialog open={openTaskModal} onOpenChange={setOpenTaskModal}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm h-9 px-3">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Task</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Task to {currentProject?.name || "Project"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddTask} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label htmlFor="title" className="text-sm font-medium">Title</label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title"
                  required
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="description" className="text-sm font-medium">Description</label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Task description (optional)"
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-1 block">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  >
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="Research">Research</option>
                    <option value="Design">Design</option>
                    <option value="Testing">Testing</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Assignee</label>
                  <select
                    value={assignedToId}
                    onChange={(e) => setAssignedToId(e.target.value)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  >
                    <option value="">Unassigned</option>
                    {projectMembers.map((m: any) => (
                      <option key={m.id} value={m.id}>
                        {m.name || m.username}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <DialogFooter className="mt-4">
                <Button type="button" variant="outline" onClick={() => setOpenTaskModal(false)}>Cancel</Button>
                <Button type="submit" disabled={loadingTask} className="shadow-lg shadow-primary/25">
                  {loadingTask ? "Creating..." : "Create Task"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Create Project Dialog */}
        <Dialog open={openProjectModal} onOpenChange={setOpenProjectModal}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateProject} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label htmlFor="pname" className="text-sm font-medium">Project Name</label>
                <Input
                  id="pname"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Mobile App Redesign"
                  required
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="pdesc" className="text-sm font-medium">Description</label>
                <Input
                  id="pdesc"
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  placeholder="Brief summary of the project"
                />
              </div>
              <DialogFooter className="mt-4">
                <Button type="button" variant="outline" onClick={() => setOpenProjectModal(false)}>Cancel</Button>
                <Button type="submit" disabled={loadingProject} className="shadow-lg shadow-primary/25">
                  {loadingProject ? "Creating..." : "Create Project"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2">
              <Avatar className="w-8 h-8">
                <AvatarImage src="" alt="User" />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                  {user ? user.name.substring(0, 2).toUpperCase() : "U"}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:flex items-center gap-1">
                <span className="text-sm font-medium">{user ? user.name : "Loading..."}</span>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/profile")}>Profile</DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-400 cursor-pointer"
              onClick={() => {
                localStorage.clear()
                router.push("/login")
              }}
            >
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
