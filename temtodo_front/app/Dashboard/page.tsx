"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/kanban/sidebar"
import { Navbar } from "@/components/kanban/navbar"
import { KanbanBoard } from "@/components/kanban/kanban-board"
import { cn } from "@/lib/utils"

export default function Dashboard() {

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  // protect route
  useEffect(() => {
    const userId = localStorage.getItem("userId")

    if (!userId) {
      router.push("/login")
    }
  }, [])


  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile Sidebar Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden transition-opacity",
          sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 lg:relative lg:z-0 transition-transform lg:transform-none",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar 
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)} 
          onTaskAdded={() => setRefreshKey(prev => prev + 1)}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1 overflow-auto p-4 lg:p-6">
          {/* Page Header */}
          <div className="mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Project Board
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Track and manage your team tasks efficiently
                </p>
              </div>
              <div className="flex items-center gap-6">
                <div className="hidden md:flex gap-6 mr-4 border-r border-border pr-6">
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tasks</span>
                    <span className="text-xl font-bold text-foreground">24</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sprint</span>
                    <span className="text-xl font-bold text-primary">68%</span>
                  </div>
                </div>
                <div className="flex -space-x-2">
                  {["SC", "MR", "AK", "JL"].map((initials, i) => (
                    <div
                      key={i}
                      className={cn(
                        "w-8 h-8 rounded-full border-2 border-background flex items-center justify-center text-xs font-medium",
                        i === 0 && "bg-blue-500 text-white",
                        i === 1 && "bg-emerald-500 text-white",
                        i === 2 && "bg-orange-500 text-white",
                        i === 3 && "bg-pink-500 text-white"
                      )}
                    >
                      {initials}
                    </div>
                  ))}
                  <div className="w-8 h-8 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-xs font-medium text-muted-foreground">
                    +3
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Kanban Board */}
          <KanbanBoard refreshKey={refreshKey} searchQuery={searchQuery} />
        </main>
      </div>
    </div>
  )
}
