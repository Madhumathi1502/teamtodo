"use client"

import { Bell, Search, Plus, ChevronDown, Menu } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { createTodo } from "@/lib/api"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface NavbarProps {
  onMenuToggle?: () => void
}
const handleAddTask = async () => {

  const title = prompt("Enter task title")

  if (!title) return

  const userId = localStorage.getItem("userId")

  if (!userId) {
    alert("User not logged in")
    return
  }

  try {

    await createTodo(Number(userId), title)

    alert("Task created successfully")

    window.location.reload()

  } catch (error) {

    console.error(error)
    alert("Failed to create task")

  }
}
export function Navbar({ onMenuToggle }: NavbarProps) {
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
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks, messages..."
            className="w-[280px] lg:w-[400px] pl-10 bg-secondary border-border focus-visible:ring-primary"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <div className="flex items-center gap-2 lg:gap-4">

  <Button
    onClick={handleAddTask}
    className="hidden sm:flex gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
  >
    <Plus className="w-4 h-4" />
    <span>Add Task</span>
  </Button>

  <Button
    onClick={handleAddTask}
    className="sm:hidden"
    size="icon"
  >
    <Plus className="w-4 h-4" />
  </Button>

</div>

        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2">
              <Avatar className="w-8 h-8">
                <AvatarImage src="" alt="User" />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                  JD
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:flex items-center gap-1">
                <span className="text-sm font-medium">John Doe</span>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Team</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-400">Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
