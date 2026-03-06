"use client"

import { useState } from "react"
import { Hash, Menu, X, Phone, Video, MoreVertical, Search } from "lucide-react"
import { ChatSidebar } from "@/components/chat/chat-sidebar"
import { MessageList, Message } from "@/components/chat/message-list"
import { MessageInput } from "@/components/chat/message-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import { LayoutDashboard } from "lucide-react"

const initialMessages: Message[] = [
  {
    id: "1",
    userId: "user1",
    userName: "Sarah Wilson",
    userInitials: "SW",
    content: "Hey team! Just pushed the latest updates to the frontend repo. Can someone review the PR?",
    timestamp: "9:30 AM",
  },
  {
    id: "2",
    userId: "user2",
    userName: "Mike Chen",
    userInitials: "MC",
    content: "I'll take a look at it. Is it the authentication flow changes?",
    timestamp: "9:32 AM",
  },
  {
    id: "3",
    userId: "user1",
    userName: "Sarah Wilson",
    userInitials: "SW",
    content: "Yes! Also added some improvements to the dashboard loading states.",
    timestamp: "9:33 AM",
  },
  {
    id: "4",
    userId: "current",
    userName: "John Doe",
    userInitials: "JD",
    content: "Great work Sarah! I noticed the performance improvements too. The dashboard loads much faster now.",
    timestamp: "9:35 AM",
    isCurrentUser: true,
  },
  {
    id: "5",
    userId: "user3",
    userName: "Emma Davis",
    userInitials: "ED",
    content: "The new animations look really smooth. Nice attention to detail!",
    timestamp: "9:40 AM",
  },
  {
    id: "6",
    userId: "user2",
    userName: "Mike Chen",
    userInitials: "MC",
    content: "PR approved! Ready to merge when you are.",
    timestamp: "9:45 AM",
  },
  {
    id: "7",
    userId: "current",
    userName: "John Doe",
    userInitials: "JD",
    content: "Perfect! I'll merge it after standup. Thanks everyone!",
    timestamp: "9:47 AM",
    isCurrentUser: true,
  },
]

const channelNames: Record<string, string> = {
  "1": "general",
  "2": "frontend-team",
  "3": "backend-team",
  "4": "design",
  "5": "announcements",
}

export default function ChatPage() {
  const [selectedChannel, setSelectedChannel] = useState("1")
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleSendMessage = (content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      userId: "current",
      userName: "John Doe",
      userInitials: "JD",
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      isCurrentUser: true,
    }
    setMessages([...messages, newMessage])
  }

  const currentChannelName = channelNames[selectedChannel] || "general"
  const isDirectMessage = selectedChannel.startsWith("dm-")

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Chat Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 lg:relative lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <ChatSidebar
          selectedChannel={selectedChannel}
          onSelectChannel={(id) => {
            setSelectedChannel(id)
            setSidebarOpen(false)
          }}
          className="w-full"
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <header className="flex items-center justify-between h-14 px-4 border-b border-border bg-background">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              {isDirectMessage ? (
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="text-xs bg-secondary text-secondary-foreground">
                    SW
                  </AvatarFallback>
                </Avatar>
              ) : (
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-secondary">
                  <Hash className="w-4 h-4 text-muted-foreground" />
                </div>
              )}
              <div>
                <h1 className="text-sm font-semibold text-foreground">
                  {isDirectMessage ? "Sarah Wilson" : currentChannelName}
                </h1>
                <p className="text-xs text-muted-foreground">
                  {isDirectMessage ? "Online" : "12 members"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="hidden sm:flex text-muted-foreground hover:text-foreground">
              <Phone className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="hidden sm:flex text-muted-foreground hover:text-foreground">
              <Video className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <Search className="w-4 h-4" />
            </Button>
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <LayoutDashboard className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </header>

        {/* Messages */}
        <MessageList messages={messages} />

        {/* Message Input */}
        <MessageInput
          onSend={handleSendMessage}
          placeholder={`Message #${currentChannelName}`}
        />
      </div>
    </div>
  )
}
