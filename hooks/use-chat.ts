"use client"

import React, { useEffect, useState, useCallback } from "react"
import { ChatService, type ChatMessage } from "@/lib/chat-service"

interface UseChatOptions {
  meetingId: string
  participantId: string
  userName: string
}

export function useChat({ meetingId, participantId, userName }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const chatServiceRef = React.useRef<ChatService | null>(null)

  useEffect(() => {
    chatServiceRef.current = new ChatService(meetingId, participantId)

    const unsubscribe = chatServiceRef.current.subscribe((message) => {
      setMessages((prev) => [...prev, message])
    })

    return unsubscribe
  }, [meetingId, participantId])

  const sendMessage = useCallback(
    (text: string) => {
      if (chatServiceRef.current) {
        chatServiceRef.current.sendMessage(text, userName)
      }
    },
    [userName],
  )

  return { messages, sendMessage }
}
