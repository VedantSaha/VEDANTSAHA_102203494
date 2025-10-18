import { signalingService, type SignalingMessage } from "./signaling"

export interface ChatMessage {
  id: string
  sender: string
  senderId: string
  text: string
  timestamp: Date
}

export class ChatService {
  private listeners: Set<(message: ChatMessage) => void> = new Set()

  constructor(
    private meetingId: string,
    private participantId: string,
  ) {}

  subscribe(callback: (message: ChatMessage) => void) {
    this.listeners.add(callback)

    const unsubscribe = signalingService.subscribe("chat-message", (message: SignalingMessage) => {
      if (message.meetingId === this.meetingId) {
        const chatMessage: ChatMessage = {
          id: message.data.id,
          sender: message.data.sender,
          senderId: message.from,
          text: message.data.text,
          timestamp: new Date(message.data.timestamp),
        }
        callback(chatMessage)
      }
    })

    return () => {
      this.listeners.delete(callback)
      unsubscribe()
    }
  }

  sendMessage(text: string, senderName: string) {
    const message: ChatMessage = {
      id: Date.now().toString(),
      sender: senderName,
      senderId: this.participantId,
      text,
      timestamp: new Date(),
    }

    // Broadcast to all participants
    signalingService.emit({
      type: "chat-message",
      from: this.participantId,
      meetingId: this.meetingId,
      data: {
        id: message.id,
        sender: message.sender,
        text: message.text,
        timestamp: message.timestamp.toISOString(),
      },
    })

    // Also emit locally
    this.listeners.forEach((callback) => callback(message))
  }
}
