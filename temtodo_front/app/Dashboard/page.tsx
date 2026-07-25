"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/kanban/sidebar"
import { Navbar } from "@/components/kanban/navbar"
import { KanbanBoard } from "@/components/kanban/kanban-board"
import { getProjectMembers } from "@/lib/api"
import { cn } from "@/lib/utils"

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeProjectId, setActiveProjectId] = useState<number | undefined>(undefined)
  const [members, setMembers] = useState<any[]>([])
  const router = useRouter()

  // protect route & load initial project ID
  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (!userId) {
      router.push("/login")
      return
    }

    const storedProj = localStorage.getItem("selectedProjectId")
    if (storedProj) {
      const pid = Number(storedProj)
      setActiveProjectId(pid)
      fetchProjectMembers(pid)
    }
  }, [router])

  const fetchProjectMembers = async (projId: number) => {
    try {
      const list = await getProjectMembers(projId)
      setMembers(list || [])
    } catch (e) {
      setMembers([])
    }
  }

  const handleProjectChange = (projId: number) => {
    if (activeProjectId === projId) return
    localStorage.setItem("selectedProjectId", String(projId))
    setActiveProjectId(projId)
    fetchProjectMembers(projId)
    setRefreshKey((prev) => prev + 1)
  }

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
          activeProjectId={activeProjectId}
          onProjectChange={handleProjectChange}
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
                <div className="flex -space-x-2">
                  {members.length > 0 ? (
                    members.slice(0, 4).map((m, i) => (
                      <div
                        key={m.id || i}
                        className={cn(
                          "w-8 h-8 rounded-full border-2 border-background flex items-center justify-center text-xs font-medium text-white",
                          i % 4 === 0 && "bg-blue-500",
                          i % 4 === 1 && "bg-emerald-500",
                          i % 4 === 2 && "bg-orange-500",
                          i % 4 === 3 && "bg-pink-500"
                        )}
                        title={m.name || m.username}
                      >
                        {(m.name || m.username || "U").substring(0, 2).toUpperCase()}
                      </div>
                    ))
                  ) : (
                    <div className="w-8 h-8 rounded-full border-2 border-background bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                      ME
                    </div>
                  )}
                  {members.length > 4 && (
                    <div className="w-8 h-8 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-xs font-medium text-muted-foreground">
                      +{members.length - 4}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Kanban Board */}
          <KanbanBoard refreshKey={refreshKey} searchQuery={searchQuery} projectId={activeProjectId} />
        </main>
      </div>
    </div>
  )
}
