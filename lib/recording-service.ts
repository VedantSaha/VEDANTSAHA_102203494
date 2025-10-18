export interface RecordingData {
  meetingId: string
  recordingId: string
  startTime: Date
  endTime?: Date
  duration: number // in milliseconds
  chunks: Blob[]
  isActive: boolean
}

export class RecordingService {
  private recordings: Map<string, RecordingData> = new Map()
  private mediaRecorders: Map<string, MediaRecorder> = new Map()
  private listeners: Set<(recordings: RecordingData[]) => void> = new Set()

  startRecording(meetingId: string, stream: MediaStream): string {
    const recordingId = `rec-${Date.now()}`
    const chunks: Blob[] = []

    try {
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "video/webm;codecs=vp9",
      })

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      mediaRecorder.start()
      this.mediaRecorders.set(recordingId, mediaRecorder)

      const recording: RecordingData = {
        meetingId,
        recordingId,
        startTime: new Date(),
        duration: 0,
        chunks,
        isActive: true,
      }

      this.recordings.set(recordingId, recording)
      this.notifyListeners()
      console.log("[v0] Recording started:", recordingId)

      return recordingId
    } catch (error) {
      console.error("[v0] Failed to start recording:", error)
      throw error
    }
  }

  stopRecording(recordingId: string): RecordingData | undefined {
    const mediaRecorder = this.mediaRecorders.get(recordingId)
    const recording = this.recordings.get(recordingId)

    if (mediaRecorder && recording) {
      mediaRecorder.stop()
      recording.endTime = new Date()
      recording.duration = recording.endTime.getTime() - recording.startTime.getTime()
      recording.isActive = false

      this.mediaRecorders.delete(recordingId)
      this.notifyListeners()
      console.log("[v0] Recording stopped:", recordingId)

      return recording
    }

    return undefined
  }

  downloadRecording(recordingId: string): void {
    const recording = this.recordings.get(recordingId)
    if (!recording || recording.chunks.length === 0) {
      console.error("[v0] Recording not found or empty")
      return
    }

    const blob = new Blob(recording.chunks, { type: "video/webm" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `meeting-${recording.meetingId}-${recordingId}.webm`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    console.log("[v0] Recording downloaded:", recordingId)
  }

  getRecording(recordingId: string): RecordingData | undefined {
    return this.recordings.get(recordingId)
  }

  getRecordingsByMeeting(meetingId: string): RecordingData[] {
    return Array.from(this.recordings.values()).filter((r) => r.meetingId === meetingId)
  }

  getAllRecordings(): RecordingData[] {
    return Array.from(this.recordings.values())
  }

  subscribe(callback: (recordings: RecordingData[]) => void) {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  private notifyListeners() {
    const recordings = Array.from(this.recordings.values())
    this.listeners.forEach((callback) => callback(recordings))
  }
}

export const recordingService = new RecordingService()
