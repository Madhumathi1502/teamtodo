"use client"

import { useState } from "react"
import Link from "next/link"
import {
  LayoutDashboard,
  MessageSquare,
  Settings,
  User,
  LogOut,
  ChevronLeft,
  FolderKanban,
  Search,
  Bell,
  Plus,
  Shield,
  Users,
  MoreHorizontal,
  Mail,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"

const menuItems = [
  { icon: FolderKanban, label: "Projects & Boards", href: "/", active: false },
  { icon: MessageSquare, label: "Team Chat", href: "/chat", active: false },
  { icon: Settings, label: "Roles & Settings", href: "/roles", active: true },
  { icon: User, label: "Profile", href: "/profile", active: false },
]

type Role = "admin" | "manager" | "member"

interface TeamMember {
  id: string
  name: string
  email: string
  avatar: string
  role: Role
  permissions: {
    canCreateProjects: boolean
    canEditTasks: boolean
    canDeleteTasks: boolean
    canManageTeam: boolean
    canViewReports: boolean
    canAccessBilling: boolean
  }
  status: "active" | "pending" | "inactive"
}

const initialTeamMembers: TeamMember[] = [
  {
    id: "1",
    name: "Sarah Chen",
    email: "sarah.chen@teamtodo.com",
    avatar: "https://i.pravatar.cc/150?u=sarah",
    role: "admin",
    permissions: {
      canCreateProjects: true,
      canEditTasks: true,
      canDeleteTasks: true,
      canManageTeam: true,
      canViewReports: true,
      canAccessBilling: true,
    },
    status: "active",
  },
  {
    id: "2",
    name: "Marcus Johnson",
    email: "marcus.j@teamtodo.com",
    avatar: "https://i.pravatar.cc/150?u=marcus",
    role: "manager",
    permissions: {
      canCreateProjects: true,
      canEditTasks: true,
      canDeleteTasks: true,
      canManageTeam: true,
      canViewReports: true,
      canAccessBilling: false,
    },
    status: "active",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "emily.r@teamtodo.com",
    avatar: "https://i.pravatar.cc/150?u=emily",
    role: "member",
    permissions: {
      canCreateProjects: false,
      canEditTasks: true,
      canDeleteTasks: false,
      canManageTeam: false,
      canViewReports: true,
      canAccessBilling: false,
    },
    status: "active",
  },
  {
    id: "4",
    name: "David Kim",
    email: "david.kim@teamtodo.com",
    avatar: "https://i.pravatar.cc/150?u=david",
    role: "member",
    permissions: {
      canCreateProjects: false,
      canEditTasks: true,
      canDeleteTasks: false,
      canManageTeam: false,
      canViewReports: false,
      canAccessBilling: false,
    },
    status: "active",
  },
  {
    id: "5",
    name: "Lisa Wang",
    email: "lisa.w@teamtodo.com",
    avatar: "https://i.pravatar.cc/150?u=lisa",
    role: "member",
    permissions: {
      canCreateProjects: false,
      canEditTasks: true,
      canDeleteTasks: false,
      canManageTeam: false,
      canViewReports: false,
      canAccessBilling: false,
    },
    status: "pending",
  },
]

const roleColors: Record<Role, string> = {
  admin: "bg-primary/20 text-primary border-primary/30",
  manager: "bg-chart-2/20 text-chart-2 border-chart-2/30",
  member: "bg-muted text-muted-foreground border-border",
}

const statusColors = {
  active: "bg-primary/20 text-primary",
  pending: "bg-chart-3/20 text-chart-3",
  inactive: "bg-muted text-muted-foreground",
}

function Sidebar({ collapsed, setCollapsed }: { collapsed: boolean; setCollapsed: (v: boolean) => void }) {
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
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "flex items-center w-full gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              item.active
                ? "bg-sidebar-accent text-primary"
                : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent"
            )}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <button
          suppressHydrationWarning
          className="flex items-center w-full gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}

export default function RolesPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialTeamMembers)
  const [searchQuery, setSearchQuery] = useState("")

  const filteredMembers = teamMembers.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const updateRole = (memberId: string, newRole: Role) => {
    setTeamMembers((prev) =>
      prev.map((member) => {
        if (member.id === memberId) {
          const defaultPermissions = {
            admin: {
              canCreateProjects: true,
              canEditTasks: true,
              canDeleteTasks: true,
              canManageTeam: true,
              canViewReports: true,
              canAccessBilling: true,
            },
            manager: {
              canCreateProjects: true,
              canEditTasks: true,
              canDeleteTasks: true,
              canManageTeam: true,
              canViewReports: true,
              canAccessBilling: false,
            },
            member: {
              canCreateProjects: false,
              canEditTasks: true,
              canDeleteTasks: false,
              canManageTeam: false,
              canViewReports: false,
              canAccessBilling: false,
            },
          }
          return { ...member, role: newRole, permissions: defaultPermissions[newRole] }
        }
        return member
      })
    )
  }

  const updatePermission = (
    memberId: string,
    permission: keyof TeamMember["permissions"],
    value: boolean
  ) => {
    setTeamMembers((prev) =>
      prev.map((member) =>
        member.id === memberId
          ? { ...member, permissions: { ...member.permissions, [permission]: value } }
          : member
      )
    )
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 lg:hidden transition-transform duration-300",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Sidebar collapsed={false} setCollapsed={() => {}} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="flex items-center justify-between h-16 px-4 lg:px-6 border-b border-border bg-card">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
            >
              <LayoutDashboard className="w-5 h-5" />
            </Button>
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search team members..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-[280px] pl-9 bg-secondary border-border"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Invite Member</span>
            </Button>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
            </Button>
            <Avatar className="w-9 h-9 border-2 border-primary/50">
              <AvatarImage src="https://i.pravatar.cc/150?u=admin" />
              <AvatarFallback>AD</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          {/* Page Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-primary/10">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Roles & Permissions</h1>
                <p className="text-muted-foreground">Manage team access and permissions</p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{teamMembers.length}</p>
                  <p className="text-sm text-muted-foreground">Total Members</p>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-chart-2/10">
                  <Shield className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {teamMembers.filter((m) => m.role === "admin" || m.role === "manager").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Admins & Managers</p>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-chart-3/10">
                  <Mail className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {teamMembers.filter((m) => m.status === "pending").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Pending Invites</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="relative sm:hidden mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search team members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-secondary border-border"
            />
          </div>

          {/* Team Members Table */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Member</TableHead>
                  <TableHead className="text-muted-foreground">Role</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">Status</TableHead>
                  <TableHead className="text-muted-foreground hidden lg:table-cell">Create Projects</TableHead>
                  <TableHead className="text-muted-foreground hidden lg:table-cell">Edit Tasks</TableHead>
                  <TableHead className="text-muted-foreground hidden xl:table-cell">Delete Tasks</TableHead>
                  <TableHead className="text-muted-foreground hidden xl:table-cell">Manage Team</TableHead>
                  <TableHead className="text-muted-foreground w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member) => (
                  <TableRow key={member.id} className="border-border">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-9 h-9">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback>
                            {member.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-foreground">{member.name}</p>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={member.role}
                        onValueChange={(value: Role) => updateRole(member.id, value)}
                      >
                        <SelectTrigger className={cn("w-[120px] h-8 text-sm border", roleColors[member.role])}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="manager">Manager</SelectItem>
                          <SelectItem value="member">Member</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="secondary" className={cn("text-xs", statusColors[member.status])}>
                        {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Switch
                        checked={member.permissions.canCreateProjects}
                        onCheckedChange={(checked) =>
                          updatePermission(member.id, "canCreateProjects", checked)
                        }
                      />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Switch
                        checked={member.permissions.canEditTasks}
                        onCheckedChange={(checked) =>
                          updatePermission(member.id, "canEditTasks", checked)
                        }
                      />
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <Switch
                        checked={member.permissions.canDeleteTasks}
                        onCheckedChange={(checked) =>
                          updatePermission(member.id, "canDeleteTasks", checked)
                        }
                      />
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <Switch
                        checked={member.permissions.canManageTeam}
                        onCheckedChange={(checked) =>
                          updatePermission(member.id, "canManageTeam", checked)
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="w-8 h-8">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Profile</DropdownMenuItem>
                          <DropdownMenuItem>Edit Permissions</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-400">Remove Member</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </main>
      </div>
    </div>
  )
}
