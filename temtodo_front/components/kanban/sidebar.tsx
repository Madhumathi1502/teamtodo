"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  LayoutDashboard,
  MessageSquare,
  Settings,
  User,
  LogOut,
  ChevronLeft,
  FolderKanban,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const menuItems = [
  { icon: FolderKanban, label: "Projects & Boards", route: "/dashboard" },
  { icon: MessageSquare, label: "Team Chat", route: "/chat" },
  { icon: Settings, label: "Roles & Settings", route: "/settings" },
  { icon: User, label: "Profile", route: "/profile" },
]

export function Sidebar() {
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
        <div className={cn("flex items-center gap-2", collapsed && "justify-center w-full")}>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
            <LayoutDashboard className="w-4 h-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold text-sidebar-foreground">TeamTodo</span>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "w-8 h-8 text-muted-foreground hover:text-foreground",
            collapsed && "hidden"
          )}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {menuItems.map((item) => (
  <button
    key={item.label}
    onClick={() => router.push(item.route)}
    className={cn(
      "flex items-center w-full gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
      "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent"
    )}
  >
    <item.icon className="w-5 h-5 shrink-0" />
    {!collapsed && <span>{item.label}</span>}
  </button>
))}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
       <button
  onClick={() => {
    localStorage.clear()
    router.push("/login")
  }}
  className={cn(
    "flex items-center w-full gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
  )}
>
  <LogOut className="w-5 h-5 shrink-0" />
  {!collapsed && <span>Logout</span>}
</button>
        
      </div>
    </aside>
  )
}
