export interface Meeting {
  id: string
  title: string
  createdBy: string
  createdAt: Date
  startedAt: Date | null
  endedAt: Date | null
  participants: MeetingParticipant[]
  status: "scheduled" | "active" | "ended"
  maxParticipants?: number
}

export interface MeetingParticipant {
  id: string
  name: string
  joinedAt: Date
  leftAt: Date | null
  isMuted: boolean
  isCameraOff: boolean
  role: "admin" | "participant"
}

export class MeetingService {
  private meetings: Map<string, Meeting> = new Map()
  private listeners: Map<string, Set<(meeting: Meeting) => void>> = new Map()

  createMeeting(title: string, createdBy: string): Meeting {
    const id = Math.random().toString(36).substring(2, 11).toUpperCase()
    const meeting: Meeting = {
      id,
      title,
      createdBy,
      createdAt: new Date(),
      startedAt: null,
      endedAt: null,
      participants: [],
      status: "scheduled",
    }

    this.meetings.set(id, meeting)
    this.notifyListeners(id, meeting)
    console.log("[v0] Meeting created:", id)

    return meeting
  }

  getMeeting(id: string): Meeting | undefined {
    return this.meetings.get(id)
  }

  startMeeting(id: string): Meeting | undefined {
    const meeting = this.meetings.get(id)
    if (meeting) {
      meeting.status = "active"
      meeting.startedAt = new Date()
      this.notifyListeners(id, meeting)
      console.log("[v0] Meeting started:", id)
    }
    return meeting
  }

  endMeeting(id: string): Meeting | undefined {
    const meeting = this.meetings.get(id)
    if (meeting) {
      meeting.status = "ended"
      meeting.endedAt = new Date()
      this.notifyListeners(id, meeting)
      console.log("[v0] Meeting ended:", id)
    }
    return meeting
  }

  addParticipant(meetingId: string, participant: MeetingParticipant): Meeting | undefined {
    const meeting = this.meetings.get(meetingId)
    if (meeting) {
      meeting.participants.push(participant)
      this.notifyListeners(meetingId, meeting)
      console.log("[v0] Participant added:", participant.name, "Role:", participant.role)
    }
    return meeting
  }

  removeParticipant(meetingId: string, participantId: string): Meeting | undefined {
    const meeting = this.meetings.get(meetingId)
    if (meeting) {
      const participant = meeting.participants.find((p) => p.id === participantId)
      if (participant) {
        participant.leftAt = new Date()
        meeting.participants = meeting.participants.filter((p) => p.id !== participantId)
        this.notifyListeners(meetingId, meeting)
        console.log("[v0] Participant removed:", participantId)
      }
    }
    return meeting
  }

  updateParticipant(
    meetingId: string,
    participantId: string,
    updates: Partial<MeetingParticipant>,
  ): Meeting | undefined {
    const meeting = this.meetings.get(meetingId)
    if (meeting) {
      const participant = meeting.participants.find((p) => p.id === participantId)
      if (participant) {
        Object.assign(participant, updates)
        this.notifyListeners(meetingId, meeting)
      }
    }
    return meeting
  }

  isAdmin(meetingId: string, participantId: string): boolean {
    const meeting = this.meetings.get(meetingId)
    if (!meeting) return false
    return meeting.createdBy === participantId
  }

  getParticipantRole(meetingId: string, participantId: string): "admin" | "participant" {
    const meeting = this.meetings.get(meetingId)
    if (!meeting) return "participant"
    return meeting.createdBy === participantId ? "admin" : "participant"
  }

  subscribe(meetingId: string, callback: (meeting: Meeting) => void) {
    if (!this.listeners.has(meetingId)) {
      this.listeners.set(meetingId, new Set())
    }
    this.listeners.get(meetingId)!.add(callback)

    return () => {
      this.listeners.get(meetingId)?.delete(callback)
    }
  }

  private notifyListeners(meetingId: string, meeting: Meeting) {
    const callbacks = this.listeners.get(meetingId)
    if (callbacks) {
      callbacks.forEach((callback) => callback(meeting))
    }
  }

  getAllMeetings(): Meeting[] {
    return Array.from(this.meetings.values())
  }

  getMeetingHistory(): Meeting[] {
    return Array.from(this.meetings.values()).filter((m) => m.status === "ended")
  }
}

export const meetingService = new MeetingService()
