export interface SignalingMessage {
  type: "offer" | "answer" | "ice-candidate" | "participant-joined" | "participant-left"
  from: string
  to?: string
  data?: any
  meetingId: string
}

export class SignalingService {
  private listeners: Map<string, Set<(message: SignalingMessage) => void>> = new Map()
  private messageQueue: SignalingMessage[] = []

  subscribe(eventType: string, callback: (message: SignalingMessage) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set())
    }
    this.listeners.get(eventType)!.add(callback)

    return () => {
      this.listeners.get(eventType)?.delete(callback)
    }
  }

  emit(message: SignalingMessage) {
    console.log("[v0] Signaling message:", message.type)
    const callbacks = this.listeners.get(message.type)
    if (callbacks) {
      callbacks.forEach((callback) => callback(message))
    }
  }

  // Simulate peer discovery - in production, this would connect to a signaling server
  simulatePeerDiscovery(meetingId: string, participantId: string) {
    // Emit participant joined event
    this.emit({
      type: "participant-joined",
      from: "system",
      meetingId,
      data: { participantId, name: `Participant ${participantId}` },
    })
  }
}

export const signalingService = new SignalingService()
