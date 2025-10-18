"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send } from "lucide-react"
import { useRef, useEffect } from "react"

interface Message {
  id: string
  sender: string
  text: string
  timestamp: Date
}

interface ChatPanelProps {
  messages: Message[]
  newMessage: string
  onNewMessageChange: (message: string) => void
  onSendMessage: () => void
}

export function ChatPanel({ messages, newMessage, onNewMessageChange, onSendMessage }: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <h2 className="font-semibold text-card-foreground">Chat</h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message) => (
          <div key={message.id} className="space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-medium text-foreground">{message.sender}</span>
              <span className="text-xs text-muted-foreground">{formatTime(message.timestamp)}</span>
            </div>
            <p className="text-sm text-card-foreground bg-secondary/30 rounded px-3 py-2 break-words">{message.text}</p>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-border space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => onNewMessageChange(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && onSendMessage()}
            className="bg-input border-border text-foreground placeholder:text-muted-foreground text-sm"
          />
          <Button
            onClick={onSendMessage}
            size="sm"
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-3"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
