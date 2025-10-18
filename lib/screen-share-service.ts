export interface ScreenShare {
  participantId: string
  participantName: string
  stream: MediaStream | null
  startedAt: Date
  isPaused: boolean
}

export class ScreenShareService {
  private activeShares: Map<string, ScreenShare> = new Map()
  private listeners: Set<(shares: ScreenShare[]) => void> = new Set()

  subscribe(callback: (shares: ScreenShare[]) => void) {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  addScreenShare(participantId: string, participantName: string, stream: MediaStream) {
    const share: ScreenShare = {
      participantId,
      participantName,
      stream,
      startedAt: new Date(),
      isPaused: false,
    }
    this.activeShares.set(participantId, share)
    this.notifyListeners()
    console.log("[v0] Screen share started:", participantName)
  }

  removeScreenShare(participantId: string) {
    const share = this.activeShares.get(participantId)
    if (share) {
      share.stream?.getTracks().forEach((track) => track.stop())
      this.activeShares.delete(participantId)
      this.notifyListeners()
      console.log("[v0] Screen share ended:", participantId)
    }
  }

  pauseScreenShare(participantId: string) {
    const share = this.activeShares.get(participantId)
    if (share) {
      share.isPaused = true
      share.stream?.getTracks().forEach((track) => {
        track.enabled = false
      })
      this.notifyListeners()
    }
  }

  resumeScreenShare(participantId: string) {
    const share = this.activeShares.get(participantId)
    if (share) {
      share.isPaused = false
      share.stream?.getTracks().forEach((track) => {
        track.enabled = true
      })
      this.notifyListeners()
    }
  }

  getActiveShares(): ScreenShare[] {
    return Array.from(this.activeShares.values())
  }

  private notifyListeners() {
    const shares = this.getActiveShares()
    this.listeners.forEach((callback) => callback(shares))
  }
}

export const screenShareService = new ScreenShareService()
