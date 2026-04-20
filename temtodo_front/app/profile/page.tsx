"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/kanban/sidebar"
import { Navbar } from "@/components/kanban/navbar"
import { cn } from "@/lib/utils"
import { getUser, updateUser } from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User, Mail, Globe, Hash, Save, CheckCircle2, LayoutDashboard, Clock } from "lucide-react"

export default function ProfilePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    bio: "",
    timezone: "",
    role: "MEMBER"
  })
  
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (userId) {
      getUser(Number(userId))
        .then((data) => {
          setUser(data)
          setFormData({
            name: data.name || "",
            username: data.username || "",
            email: data.email || "",
            bio: data.bio || "",
            timezone: data.timezone || "",
            role: data.role || "MEMBER"
          })
          setIsLoading(false)
        })
        .catch((err) => {
          console.error(err)
          setIsLoading(false)
        })
    } else {
      setIsLoading(false)
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setIsSuccess(false)
    const userId = localStorage.getItem("userId")
    if (!userId) return

    try {
      await updateUser(Number(userId), formData)
      setIsSuccess(true)
      setTimeout(() => setIsSuccess(false), 3000)
      
      // Update local storage name if it changed
      localStorage.setItem("userName", formData.name)
    } catch (err) {
      console.error(err)
      alert("Failed to update profile")
    } finally {
      setIsSaving(false)
    }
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
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Profile Settings</h1>
              <p className="text-muted-foreground mt-1">Manage your personal information and preferences.</p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center p-12">
                <p className="text-muted-foreground animate-pulse">Loading Profile...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Avatar & Stats */}
                <div className="lg:col-span-1 space-y-6">
                  {/* Proflie Card */}
                  <div className="bg-card border-border rounded-xl p-6 shadow-sm flex flex-col items-center text-center">
                    <div className="relative">
                      <Avatar className="w-24 h-24 border-4 border-background shadow-md">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-semibold">
                          {formData.name.substring(0, 2).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 border-2 border-background rounded-full"></div>
                    </div>
                    <h2 className="text-xl font-bold mt-4 text-foreground">{formData.name || "User Name"}</h2>
                    <p className="text-muted-foreground text-sm">@{formData.username || "username"}</p>
                    
                    <div className="mt-6 flex gap-2 w-full">
                      <div className="flex-1 bg-secondary rounded-lg p-3">
                        <span className="block text-2xl font-bold text-foreground">12</span>
                        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Tasks Done</span>
                      </div>
                      <div className="flex-1 bg-secondary rounded-lg p-3">
                        <span className="block text-2xl font-bold text-foreground">4</span>
                        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Projects</span>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="bg-card border-border rounded-xl p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4 border-b border-border pb-2">Recent Activity</h3>
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <div className="mt-0.5 p-1.5 bg-primary/10 rounded-full h-fit text-primary">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm text-foreground">Completed task <span className="font-medium">"Update auth flow"</span></p>
                          <span className="text-xs text-muted-foreground">2 hours ago</span>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="mt-0.5 p-1.5 bg-blue-500/10 rounded-full h-fit text-blue-500">
                          <LayoutDashboard className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm text-foreground">Joined <span className="font-medium">Backend Sync</span> board</p>
                          <span className="text-xs text-muted-foreground">Yesterday</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Settings Form */}
                <div className="lg:col-span-2">
                  <div className="bg-card border-border rounded-xl shadow-sm">
                    <form onSubmit={handleSubmit}>
                      <div className="p-6 border-b border-border">
                        <h3 className="text-lg font-semibold text-foreground">Personal Details</h3>
                        <p className="text-sm text-muted-foreground mt-1">Update your personal data and how others see you on Zynkora.</p>
                      </div>
                      
                      <div className="p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Full Name */}
                          <div className="space-y-2">
                            <Label htmlFor="name" className="text-foreground">Full Name</Label>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="pl-9 bg-input border-border focus:border-primary focus:ring-primary"
                                placeholder="Your full name"
                                required
                              />
                            </div>
                          </div>

                          {/* Username */}
                          <div className="space-y-2">
                            <Label htmlFor="username" className="text-foreground">Username</Label>
                            <div className="relative">
                              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                className="pl-9 bg-input border-border focus:border-primary focus:ring-primary"
                                placeholder="e.g. jdoe123"
                              />
                            </div>
                          </div>

                          {/* Email */}
                          <div className="space-y-2">
                            <Label htmlFor="email" className="text-foreground">Email Address</Label>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="pl-9 bg-input border-border focus:border-primary focus:ring-primary"
                                placeholder="your.email@example.com"
                                required
                              />
                            </div>
                          </div>

                          {/* Timezone */}
                          <div className="space-y-2">
                            <Label htmlFor="timezone" className="text-foreground">Timezone</Label>
                            <div className="relative">
                              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                id="timezone"
                                name="timezone"
                                value={formData.timezone}
                                onChange={handleChange}
                                className="pl-9 bg-input border-border focus:border-primary focus:ring-primary"
                                placeholder="e.g. America/New_York or UTC"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Bio */}
                        <div className="space-y-2">
                          <Label htmlFor="bio" className="text-foreground">Professional Bio</Label>
                          <Textarea
                            id="bio"
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            className="bg-input border-border focus:border-primary focus:ring-primary min-h-[120px]"
                            placeholder="Tell us a little about yourself, your role, and your skills..."
                          />
                          <p className="text-xs text-muted-foreground">Brief description for your profile. URLs are hyperlinked.</p>
                        </div>
                      </div>

                      <div className="p-6 border-t border-border bg-muted/40 flex items-center justify-end gap-4 rounded-b-xl">
                        {isSuccess && (
                          <span className="text-sm font-medium text-primary flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Saved successfully
                          </span>
                        )}
                        <Button
                          type="submit"
                          disabled={isSaving}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm px-6"
                        >
                          {isSaving ? "Saving..." : (
                            <>
                              <Save className="w-4 h-4 mr-2" />
                              Save Changes
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
