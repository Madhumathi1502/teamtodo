"use client"

import { useState, useEffect, useRef } from "react"
import { Sidebar } from "@/components/kanban/sidebar"
import { Navbar } from "@/components/kanban/navbar"
import { cn } from "@/lib/utils"
import SockJS from "sockjs-client"
import { Client } from "@stomp/stompjs"
import { getMessages, getUser } from "@/lib/api"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Send, Smile, Paperclip, Hash, Phone, Video, Info, Search } from "lucide-react"

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState("")
  const [typingUser, setTypingUser] = useState<string | null>(null)
  
  const [activeChannel, setActiveChannel] = useState("general")
  const [currentUser, setCurrentUser] = useState<any>(null)

  const stompClient = useRef<Client | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, typingUser])

  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (userId) {
      getUser(Number(userId)).then(setCurrentUser).catch(console.error)
    }

    getMessages().then(setMessages).catch(console.error)

    const socket = new SockJS("http://localhost:8081/ws")
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe("/topic/messages", (message) => {
          const msg = JSON.parse(message.body)
          if (msg.type === "CHAT") {
            setMessages((prev) => [...prev, msg])
          } else if (msg.type === "TYPING") {
            setTypingUser((prev) => {
              if (prev !== msg.senderName) {
                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
                typingTimeoutRef.current = setTimeout(() => setTypingUser(null), 2000)
              }
              return msg.senderName
            })
          }
        })
      },
    })
    client.activate()
    stompClient.current = client

    return () => {
      client.deactivate()
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    }
  }, [])

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value)
    if (stompClient.current?.connected && currentUser) {
      // Throttle typing events or send immediately
      stompClient.current.publish({
        destination: "/app/chat.sendMessage",
        body: JSON.stringify({ type: "TYPING", senderName: currentUser.name }),
      })
    }
  }

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !stompClient.current?.connected || !currentUser) return

    const chatMessage = {
      senderId: currentUser.id,
      senderName: currentUser.name,
      content: input,
      type: "CHAT",
    }
    stompClient.current.publish({
      destination: "/app/chat.sendMessage",
      body: JSON.stringify(chatMessage),
    })
    setInput("")
    setTypingUser(null)
  }

  // Mock Data for the Chat Sidebar
  const channels = [
    { id: "general", name: "general", unread: 0 },
    { id: "frontend", name: "frontend-sync", unread: 3 },
    { id: "backend", name: "backend-api", unread: 0 },
    { id: "design", name: "design-system", unread: 0 },
  ]

  const initialDms = [
    { id: "u1", name: "Alex Kumar", online: true, avatar: "A" },
    { id: "u2", name: "Maria Rodriguez", online: true, avatar: "M" },
    { id: "u3", name: "David Chen", online: false, avatar: "D" },
  ]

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
        <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        
        {/* 2-Pane Chat Layout */}
        <main className="flex-1 flex overflow-hidden">
          
          {/* Chat Sidebar (Channels & DMs) */}
          <div className="w-64 flex-shrink-0 border-r border-border bg-card flex flex-col hidden md:flex">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-foreground text-lg">Zynkora Team</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Workspace Chat</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-3 space-y-6">
              {/* Channels */}
              <div>
                <div className="flex items-center justify-between px-2 mb-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Channels</span>
                </div>
                <div className="space-y-0.5">
                  {channels.map((channel) => (
                    <button
                      key={channel.id}
                      onClick={() => setActiveChannel(channel.id)}
                      className={cn(
                        "w-full flex items-center justify-between px-2 py-1.5 rounded-md text-sm transition-colors",
                        activeChannel === channel.id 
                          ? "bg-primary/10 text-primary font-medium" 
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 opacity-70" />
                        <span>{channel.name}</span>
                      </div>
                      {channel.unread > 0 && (
                        <span className="bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {channel.unread}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Messages */}
              <div>
                <div className="flex items-center justify-between px-2 mb-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Direct Messages</span>
                </div>
                <div className="space-y-0.5">
                  {initialDms.map((dm) => (
                    <button
                      key={dm.id}
                      onClick={() => setActiveChannel(dm.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-2 py-1.5 rounded-md text-sm transition-colors",
                        activeChannel === dm.id 
                          ? "bg-primary/10 text-primary font-medium" 
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      )}
                    >
                      <div className="relative">
                        <Avatar className="w-6 h-6 border border-border">
                          <AvatarFallback className="text-[10px] bg-secondary text-foreground">{dm.avatar}</AvatarFallback>
                        </Avatar>
                        {dm.online && (
                          <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border border-card" />
                        )}
                      </div>
                      <span>{dm.name}</span>
                    </button>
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
                  {channels.find(c => c.id === activeChannel)?.name || "Chat"}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2 mr-4">
                  <Avatar className="w-7 h-7 border-2 border-background"><AvatarFallback className="text-[10px] bg-primary text-primary-foreground">M</AvatarFallback></Avatar>
                  <Avatar className="w-7 h-7 border-2 border-background"><AvatarFallback className="text-[10px] bg-blue-500 text-white">D</AvatarFallback></Avatar>
                  <Avatar className="w-7 h-7 border-2 border-background"><AvatarFallback className="text-[10px] bg-secondary text-foreground">+2</AvatarFallback></Avatar>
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
                  Welcome to the beginning of the #{channels.find(c => c.id === activeChannel)?.name || "chat"} channel.
                </div>
              </div>

              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-70">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Hash className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMe = currentUser && msg.senderId === currentUser.id
                  const showAvatar = i === 0 || messages[i - 1].senderId !== msg.senderId

                  return (
                    <div key={i} className={cn("flex gap-3", isMe ? "justify-end flex-row-reverse" : "justify-start")}>
                      {/* Avatar */}
                      <div className={cn("w-8 flex-shrink-0", !showAvatar && "opacity-0")}>
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className={cn("text-xs font-semibold", isMe ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}>
                            {msg.senderName?.substring(0, 2).toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                      </div>

                      {/* Message Content */}
                      <div className={cn("flex flex-col max-w-[70%]", isMe ? "items-end" : "items-start")}>
                        {showAvatar && (
                          <div className="flex items-baseline gap-2 mb-1">
                            <span className="text-sm font-semibold text-foreground">{msg.senderName}</span>
                            <span className="text-[10px] text-muted-foreground">Just now</span>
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
              {typingUser && typingUser !== currentUser?.name && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 flex-shrink-0">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-secondary text-foreground text-xs">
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
                  placeholder={`Message #${channels.find(c => c.id === activeChannel)?.name || "channel"}`}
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
                    disabled={!stompClient.current?.connected || !input.trim()}
                  >
                    <Send className="w-4 h-4 ml-0.5" />
                  </Button>
                </div>
              </form>
              <div className="text-center mt-2">
                <span className="text-[10px] text-muted-foreground">
                  <strong>Return</strong> to send. <strong>Shift + Return</strong> to add a new line.
                </span>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  )
}
