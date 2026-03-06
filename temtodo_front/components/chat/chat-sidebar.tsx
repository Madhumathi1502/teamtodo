"use client"

import { Hash, Plus, Users, ChevronDown, Circle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface Channel {
  id: string
  name: string
  unread?: number
}

interface DirectMessage {
  id: string
  name: string
  avatar?: string
  initials: string
  online: boolean
  unread?: number
}

const channels: Channel[] = [
  { id: "1", name: "general", unread: 3 },
  { id: "2", name: "frontend-team" },
  { id: "3", name: "backend-team", unread: 1 },
  { id: "4", name: "design" },
  { id: "5", name: "announcements" },
]

const directMessages: DirectMessage[] = [
  { id: "1", name: "Sarah Wilson", initials: "SW", online: true, unread: 2 },
  { id: "2", name: "Mike Chen", initials: "MC", online: true },
  { id: "3", name: "Emma Davis", initials: "ED", online: false },
  { id: "4", name: "Alex Johnson", initials: "AJ", online: false },
]

interface ChatSidebarProps {
  selectedChannel: string
  onSelectChannel: (id: string) => void
  className?: string
}

export function ChatSidebar({ selectedChannel, onSelectChannel, className }: ChatSidebarProps) {
  return (
    <aside className={cn("flex flex-col h-full bg-sidebar border-r border-sidebar-border", className)}>
      <div className="flex items-center justify-between px-4 h-14 border-b border-sidebar-border">
        <h2 className="text-sm font-semibold text-sidebar-foreground">Team Chat</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="mb-4">
          <div className="flex items-center justify-between px-2 mb-2">
            <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              <ChevronDown className="w-3 h-3" />
              <span>Channels</span>
            </div>
            <Button variant="ghost" size="icon" className="w-5 h-5 text-muted-foreground hover:text-foreground">
              <Plus className="w-3 h-3" />
            </Button>
          </div>
          <div className="space-y-0.5">
            {channels.map((channel) => (
              <button
                key={channel.id}
                suppressHydrationWarning
                onClick={() => onSelectChannel(channel.id)}
                className={cn(
                  "flex items-center justify-between w-full px-2 py-1.5 rounded-md text-sm transition-colors",
                  selectedChannel === channel.id
                    ? "bg-sidebar-accent text-primary"
                    : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 shrink-0" />
                  <span>{channel.name}</span>
                </div>
                {channel.unread && (
                  <span className="flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-full">
                    {channel.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              <ChevronDown className="w-3 h-3" />
              <span>Direct Messages</span>
            </div>
            <Button variant="ghost" size="icon" className="w-5 h-5 text-muted-foreground hover:text-foreground">
              <Plus className="w-3 h-3" />
            </Button>
          </div>
          <div className="space-y-0.5">
            {directMessages.map((dm) => (
              <button
                key={dm.id}
                suppressHydrationWarning
                onClick={() => onSelectChannel(`dm-${dm.id}`)}
                className={cn(
                  "flex items-center justify-between w-full px-2 py-1.5 rounded-md text-sm transition-colors",
                  selectedChannel === `dm-${dm.id}`
                    ? "bg-sidebar-accent text-primary"
                    : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Avatar className="w-6 h-6">
                      <AvatarImage src={dm.avatar} alt={dm.name} />
                      <AvatarFallback className="text-[10px] bg-secondary text-secondary-foreground">
                        {dm.initials}
                      </AvatarFallback>
                    </Avatar>
                    <Circle
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 fill-current",
                        dm.online ? "text-green-500" : "text-muted-foreground"
                      )}
                    />
                  </div>
                  <span className="truncate">{dm.name}</span>
                </div>
                {dm.unread && (
                  <span className="flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-full">
                    {dm.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">4 members online</span>
        </div>
      </div>
    </aside>
  )
}
