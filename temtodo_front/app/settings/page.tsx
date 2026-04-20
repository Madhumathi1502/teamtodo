"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/kanban/sidebar"
import { Navbar } from "@/components/kanban/navbar"
import { cn } from "@/lib/utils"
import { getUsers, updateUser } from "@/lib/api"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { MoreVertical, Shield, UserCog, User, Eye } from "lucide-react"

export default function SettingsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTeam = () => {
    getUsers().then(data => {
      setUsers(data)
      setLoading(false)
    }).catch(err => {
      console.error(err)
      setLoading(false)
    })
  }

  useEffect(() => {
    fetchTeam()
  }, [])

  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      const userToUpdate = users.find(u => u.id === userId)
      if (!userToUpdate) return
      
      const payload = {
        name: userToUpdate.name,
        email: userToUpdate.email,
        username: userToUpdate.username,
        bio: userToUpdate.bio,
        timezone: userToUpdate.timezone,
        role: newRole
      }
      
      await updateUser(userId, payload)
      fetchTeam() // Refresh list
    } catch (err) {
      console.error(err)
      alert("Failed to update role")
    }
  }

  const roleConfig: Record<string, { icon: any, color: string, badge: string, label: string }> = {
    OWNER: { icon: Shield, color: "text-red-500", badge: "bg-red-500/10 text-red-500", label: "Owner" },
    ADMIN: { icon: UserCog, color: "text-blue-500", badge: "bg-blue-500/10 text-blue-500", label: "Admin" },
    MEMBER: { icon: User, color: "text-primary", badge: "bg-primary/10 text-primary", label: "Member" },
    VIEWER: { icon: Eye, color: "text-muted-foreground", badge: "bg-muted text-foreground", label: "Viewer" }
  }

  const getRoleBadge = (roleStr: string) => {
    const role = roleStr || "MEMBER"
    const config = roleConfig[role] || roleConfig.MEMBER
    return (
      <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold flex items-center w-fit gap-1", config.badge)}>
        <config.icon className="w-3 h-3" />
        {config.label}
      </span>
    )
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

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto bg-background/50">
          <div className="max-w-6xl mx-auto p-4 lg:p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Workspace Settings</h1>
              <p className="text-muted-foreground mt-1">Manage your team members and their roles.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              
              {/* Left Column: Members Table */}
              <div className="xl:col-span-2 space-y-6">
                <div className="bg-card border-border rounded-xl shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-border flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-foreground">Team Members</h2>
                      <p className="text-sm text-muted-foreground mt-1">Users with access to this Zynkora workspace</p>
                    </div>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20">
                      Invite Member
                    </Button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-muted/40 text-muted-foreground uppercase text-xs font-semibold border-b border-border">
                        <tr>
                          <th className="px-6 py-4">User</th>
                          <th className="px-6 py-4">Role</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading ? (
                          <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground animate-pulse">
                              Loading members...
                            </td>
                          </tr>
                        ) : users.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                              No members found.
                            </td>
                          </tr>
                        ) : (
                          users.map((user) => (
                            <tr key={user.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-10 w-10 border border-border">
                                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                                      {user.name?.substring(0, 2).toUpperCase() || "U"}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="font-medium text-foreground">{user.name}</div>
                                    <div className="text-xs text-muted-foreground">{user.email}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getRoleBadge(user.role)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="flex items-center gap-1.5 text-xs font-medium text-green-500">
                                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                  Active
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                      <MoreVertical className="w-4 h-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleRoleChange(user.id, "OWNER")}>Make Owner</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleRoleChange(user.id, "ADMIN")}>Make Admin</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleRoleChange(user.id, "MEMBER")}>Make Member</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleRoleChange(user.id, "VIEWER")}>Make Viewer</DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Column: Roles Explainer */}
              <div className="xl:col-span-1 space-y-6">
                <div className="bg-card border-border rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Role Permissions</h3>
                  
                  <div className="space-y-4">
                    <div className="flex gap-4 p-4 rounded-lg bg-muted/40 border border-border">
                      <div className="mt-1">
                        <Shield className="w-5 h-5 text-red-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground text-sm">Owner</h4>
                        <p className="text-xs text-muted-foreground mt-1">Full access to all settings, billing, and complete control over the workspace and all its members.</p>
                      </div>
                    </div>

                    <div className="flex gap-4 p-4 rounded-lg bg-muted/40 border border-border">
                      <div className="mt-1">
                        <UserCog className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground text-sm">Admin</h4>
                        <p className="text-xs text-muted-foreground mt-1">Can manage projects, tasks, and members, but cannot access billing or delete the workspace.</p>
                      </div>
                    </div>

                    <div className="flex gap-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="mt-1">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground text-sm">Member</h4>
                        <p className="text-xs text-muted-foreground mt-1">Standard user. Can create, edit, and assign tasks, and participate in project chats.</p>
                      </div>
                    </div>

                    <div className="flex gap-4 p-4 rounded-lg bg-muted/40 border border-border">
                      <div className="mt-1">
                        <Eye className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground text-sm">Viewer</h4>
                        <p className="text-xs text-muted-foreground mt-1">Read-only access to projects and tasks. Cannot interact, edit, or comment.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
