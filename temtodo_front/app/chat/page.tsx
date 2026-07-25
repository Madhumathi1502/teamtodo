"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Sidebar } from "@/components/kanban/sidebar"
import { Navbar } from "@/components/kanban/navbar"
import { cn } from "@/lib/utils"
import SockJS from "sockjs-client"
import { Client, StompSubscription } from "@stomp/stompjs"
import { getMessages, getUser, getUserProjects, createProject, getProjectMembers } from "@/lib/api"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Send, Smile, Paperclip, Hash, Phone, Video, Info, Search } from "lucide-react"

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState("")
  const [typingUser, setTypingUser] = useState<string | null>(null)
  const [connected, setConnected] = useState(false)

  const [projects, setProjects] = useState<any[]>([])
  const [activeProjectId, setActiveProjectId] = useState<number | null>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [projectMembers, setProjectMembers] = useState<any[]>([])

  const stompClient = useRef<Client | null>(null)
  const subscriptionRef = useRef<StompSubscription | null>(null)
  const activeProjectIdRef = useRef<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    activeProjectIdRef.current = activeProjectId
  }, [activeProjectId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, typingUser])

  // 1. Initial Load: User & Projects
  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (!userId) return

    const uId = Number(userId)
    getUser(uId).then(setCurrentUser).catch(console.error)

    getUserProjects(uId)
      .then(async (list) => {
        let projs = list
        if (!Array.isArray(projs) || projs.length === 0) {
          const defaultP = await createProject(uId, "Default Workspace", "Primary workspace")
          projs = [defaultP]
        }
        setProjects(projs)

        const storedId = localStorage.getItem("selectedProjectId")
        const found = projs.find((p: any) => p.id === Number(storedId))
        const initialId = found ? found.id : projs[0].id
        setActiveProjectId(initialId)
        localStorage.setItem("selectedProjectId", String(initialId))
      })
      .catch(console.error)
  }, [])

  // 2. Load Members for Active Project
  useEffect(() => {
    if (!activeProjectId) return
    getProjectMembers(activeProjectId)
      .then(setProjectMembers)
      .catch(() => setProjectMembers([]))
  }, [activeProjectId])

  const subscribeToProjectTopic = useCallback((client: Client, projId: number) => {
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe()
      subscriptionRef.current = null
    }

    const topic = `/topic/team/${projId}`
    subscriptionRef.current = client.subscribe(topic, (message) => {
      try {
        const msg = JSON.parse(message.body)
        if (msg.type === "CHAT") {
          setMessages((prev) => {
            if (msg.id != null && prev.some((m) => m.id === msg.id)) return prev
            return [...prev, msg]
          })
        } else if (msg.type === "TYPING") {
          const myId = Number(localStorage.getItem("userId"))
          if (msg.senderId === myId) return
          setTypingUser((prev) => {
            if (prev !== msg.senderName) {
              if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
              typingTimeoutRef.current = setTimeout(() => setTypingUser(null), 2500)
            }
            return msg.senderName
          })
        }
      } catch (err) {
        console.error("Failed to parse chat message", err, message.body)
      }
    })
  }, [])

  // 3. Setup STOMP WebSocket Client
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8081/ws") as any,
      reconnectDelay: 5000,
      debug: () => {},
      onConnect: () => {
        console.log("WebSocket Connected")
        setConnected(true)
        const projId = activeProjectIdRef.current
        if (projId) {
          subscribeToProjectTopic(client, projId)
        }
      },
      onDisconnect: () => {
        setConnected(false)
      },
      onStompError: (frame) => {
        console.error("STOMP error", frame)
        setConnected(false)
      },
      onWebSocketClose: () => {
        setConnected(false)
      },
    })

    client.activate()
    stompClient.current = client

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe()
        subscriptionRef.current = null
      }
      client.deactivate()
      stompClient.current = null
      setConnected(false)
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    }
  }, [subscribeToProjectTopic])

  // 5. Handle Project / Channel Switch
  const handleSelectProject = (projId: number) => {
    if (projId === activeProjectId) return
    setActiveProjectId(projId)
    localStorage.setItem("selectedProjectId", String(projId))
    setMessages([])
    setTypingUser(null)
  }

  // Load message history + resubscribe on activeProjectId change
  useEffect(() => {
    if (!activeProjectId) return
    getMessages(activeProjectId).then(setMessages).catch(console.error)
    if (stompClient.current?.connected) {
      subscribeToProjectTopic(stompClient.current, activeProjectId)
    }
  }, [activeProjectId, subscribeToProjectTopic])

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value)
    if (stompClient.current?.connected && currentUser && activeProjectId) {
      stompClient.current.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({
          userId: currentUser.id,
          teamId: activeProjectId,
          username: currentUser.name || currentUser.email,
          type: "TYPING",
        }),
      })
    }
  }

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !stompClient.current?.connected || !currentUser || !activeProjectId) return

    const trimmed = input.trim()
    const chatPayload = {
      userId: currentUser.id,
      teamId: activeProjectId,
      username: currentUser.name || currentUser.email,
      content: trimmed,
      type: "CHAT",
    }

    // Optimistic UI so sender sees the message immediately
    const optimistic = {
      id: `tmp-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name || currentUser.email,
      teamId: activeProjectId,
      content: trimmed,
      type: "CHAT",
    }
    setMessages((prev) => [...prev, optimistic])

    stompClient.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify(chatPayload),
    })

    setInput("")
    setTypingUser(null)
  }

  const activeProject = projects.find((p) => p.id === activeProjectId)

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

      {/* Main Navigation Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 lg:relative lg:z-0 transition-transform lg:transform-none",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          activeProjectId={activeProjectId || undefined}
          onProjectChange={handleSelectProject}
        />

        {/* 2-Pane Chat Layout */}
        <main className="flex-1 flex overflow-hidden">

          {/* Chat Sidebar (Projects & Members) */}
          <div className="w-64 flex-shrink-0 border-r border-border bg-card flex flex-col hidden md:flex">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-foreground text-lg">Team Channels</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Project Specific Chat</p>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-6">
              {/* Project Channels */}
              <div>
                <div className="flex items-center justify-between px-2 mb-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Projects</span>
                </div>
                <div className="space-y-0.5">
                  {projects.map((proj) => (
                    <button
                      key={proj.id}
                      onClick={() => handleSelectProject(proj.id)}
                      className={cn(
                        "w-full flex items-center justify-between px-2 py-1.5 rounded-md text-sm transition-colors",
                        activeProjectId === proj.id
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      )}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Hash className="w-4 h-4 opacity-70 shrink-0" />
                        <span className="truncate">{proj.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Project Members */}
              <div>
                <div className="flex items-center justify-between px-2 mb-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Project Members</span>
                </div>
                <div className="space-y-1">
                  {projectMembers.map((m: any) => (
                    <div
                      key={m.id}
                      className="w-full flex items-center gap-3 px-2 py-1.5 text-sm text-muted-foreground"
                    >
                      <Avatar className="w-6 h-6 border border-border">
                        <AvatarFallback className="text-[10px] bg-secondary text-foreground font-medium">
                          {(m.name || m.username || "U").substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate">{m.name || m.username}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Active Chat Area */}
          <div className="flex-1 flex flex-col min-w-0 bg-background">

            {/* Header */}
            <header className="h-14 border-b border-border flex items-center justify-between px-4 bg-card/50 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <Hash className="w-5 h-5 text-muted-foreground" />
                <h3 className="font-semibold text-foreground">
                  {activeProject ? activeProject.name : "Chat Channel"}
                </h3>
                <span
                  className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full font-medium",
                    connected
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-amber-500/15 text-amber-500"
                  )}
                >
                  {connected ? "Live" : "Connecting..."}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2 mr-4">
                  {projectMembers.slice(0, 3).map((m, i) => (
                    <Avatar key={m.id || i} className="w-7 h-7 border-2 border-background">
                      <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">
                        {(m.name || m.username || "U").substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                <div className="hidden sm:flex items-center gap-1 border-r border-border pr-2">
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground"><Phone className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground"><Video className="w-4 h-4" /></Button>
                </div>
                <div className="flex items-center gap-1 pl-2">
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground"><Search className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground"><Info className="w-4 h-4" /></Button>
                </div>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div className="text-center my-6">
                <div className="inline-block bg-muted/50 px-3 py-1 rounded-full text-xs text-muted-foreground font-medium">
                  Welcome to #{activeProject ? activeProject.name : "channel"} project chat room.
                </div>
              </div>

              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-70">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Hash className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                  <p>No messages yet in this project. Start the conversation!</p>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMe = currentUser && msg.senderId === currentUser.id
                  const showAvatar = i === 0 || messages[i - 1].senderId !== msg.senderId

                  return (
                    <div key={msg.id || i} className={cn("flex gap-3", isMe ? "justify-end flex-row-reverse" : "justify-start")}>
                      {/* Avatar */}
                      <div className={cn("w-8 flex-shrink-0", !showAvatar && "opacity-0")}>
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className={cn("text-xs font-semibold", isMe ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}>
                            {(msg.senderName || "U").substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </div>

                      {/* Message Content */}
                      <div className={cn("flex flex-col max-w-[70%]", isMe ? "items-end" : "items-start")}>
                        {showAvatar && (
                          <div className="flex items-baseline gap-2 mb-1">
                            <span className="text-sm font-semibold text-foreground">{msg.senderName}</span>
                          </div>
                        )}
                        <div className={cn(
                          "px-4 py-2.5 text-sm shadow-sm",
                          isMe
                            ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
                            : "bg-card border border-border text-foreground rounded-2xl rounded-tl-sm"
                        )}>
                          <span className="leading-relaxed">{msg.content}</span>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}

              {/* Typing Indicator */}
              {typingUser && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 flex-shrink-0">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-secondary text-foreground text-xs font-semibold">
                        {typingUser.substring(0, 1).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="bg-card border border-border text-muted-foreground rounded-2xl rounded-tl-sm px-4 py-2 text-xs flex items-center gap-1.5 shadow-sm">
                    <span className="font-medium text-foreground">{typingUser}</span> is typing
                    <span className="flex gap-0.5 ml-1">
                      <span className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce"></span>
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="p-4 pt-2 bg-background">
              <form onSubmit={sendMessage} className="relative flex items-end gap-2 bg-card border border-border rounded-xl shadow-sm focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all p-2">
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground shrink-0 rounded-lg">
                  <Paperclip className="w-5 h-5" />
                </Button>
                <Input
                  className="flex-1 bg-transparent border-0 focus-visible:ring-0 px-1 py-3 h-auto min-h-[44px] shadow-none resize-none"
                  placeholder={`Message #${activeProject ? activeProject.name : "channel"}`}
                  value={input}
                  onChange={handleTyping}
                  autoComplete="off"
                />
                <div className="flex items-center gap-1 shrink-0">
                  <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground rounded-lg">
                    <Smile className="w-5 h-5" />
                  </Button>
                  <Button
                    type="submit"
                    size="icon"
                    className="h-9 w-9 rounded-lg bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 transition-transform active:scale-95"
                    disabled={!connected || !input.trim()}
                  >
                    <Send className="w-4 h-4 ml-0.5" />
                  </Button>
                </div>
              </form>
            </div>

          </div>
        </main>
      </div>
    </div>
  )
}
