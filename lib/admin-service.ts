import { signalingService } from "./signaling"

export interface AdminAction {
  type: "mute-participant" | "unmute-participant" | "remove-participant" | "lock-meeting" | "unlock-meeting"
  targetParticipantId?: string
  performedBy: string
  timestamp: Date
}

export class AdminService {
  private listeners: Set<(action: AdminAction) => void> = new Set()

  subscribe(callback: (action: AdminAction) => void) {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  muteParticipant(participantId: string, performedBy: string) {
    const action: AdminAction = {
      type: "mute-participant",
      targetParticipantId: participantId,
      performedBy,
      timestamp: new Date(),
    }
    this.emit(action)
  }

  unmuteParticipant(participantId: string, performedBy: string) {
    const action: AdminAction = {
      type: "unmute-participant",
      targetParticipantId: participantId,
      performedBy,
      timestamp: new Date(),
    }
    this.emit(action)
  }

  removeParticipant(participantId: string, performedBy: string) {
    const action: AdminAction = {
      type: "remove-participant",
      targetParticipantId: participantId,
      performedBy,
      timestamp: new Date(),
    }
    this.emit(action)
    console.log("[v0] Participant removed by admin:", participantId)
  }

  lockMeeting(performedBy: string) {
    const action: AdminAction = {
      type: "lock-meeting",
      performedBy,
      timestamp: new Date(),
    }
    this.emit(action)
  }

  unlockMeeting(performedBy: string) {
    const action: AdminAction = {
      type: "unlock-meeting",
      performedBy,
      timestamp: new Date(),
    }
    this.emit(action)
  }

  private emit(action: AdminAction) {
    this.listeners.forEach((callback) => callback(action))
    signalingService.emit({
      type: "admin-action",
      from: action.performedBy,
      meetingId: "",
      data: action,
    })
  }
}

export const adminService = new AdminService()
