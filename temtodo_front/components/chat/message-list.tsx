"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export interface Message {
  id: string
  userId: string
  userName: string
  userInitials: string
  userAvatar?: string
  content: string
  timestamp: string
  isCurrentUser?: boolean
}

interface MessageListProps {
  messages: Message[]
}

export function MessageList({ messages }: MessageListProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message, index) => {
        const showAvatar = index === 0 || messages[index - 1].userId !== message.userId
        
        return (
          <div
            key={message.id}
            className={cn(
              "flex gap-3",
              message.isCurrentUser && "flex-row-reverse"
            )}
          >
            {showAvatar ? (
              <Avatar className="w-9 h-9 shrink-0">
                <AvatarImage src={message.userAvatar} alt={message.userName} />
                <AvatarFallback className="text-xs bg-secondary text-secondary-foreground">
                  {message.userInitials}
                </AvatarFallback>
              </Avatar>
            ) : (
              <div className="w-9 shrink-0" />
            )}
            
            <div className={cn("flex flex-col gap-1 max-w-[70%]", message.isCurrentUser && "items-end")}>
              {showAvatar && (
                <div className={cn("flex items-center gap-2", message.isCurrentUser && "flex-row-reverse")}>
                  <span className="text-sm font-medium text-foreground">{message.userName}</span>
                  <span className="text-xs text-muted-foreground">{message.timestamp}</span>
                </div>
              )}
              <div
                className={cn(
                  "px-4 py-2.5 rounded-2xl text-sm",
                  message.isCurrentUser
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-secondary text-secondary-foreground rounded-bl-md"
                )}
              >
                {message.content}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
