"use client"

import { useState, useCallback } from "react"
import { recordingService, type RecordingData } from "@/lib/recording-service"

export function useRecording(meetingId: string, stream: MediaStream | null) {
  const [isRecording, setIsRecording] = useState(false)
  const [currentRecordingId, setCurrentRecordingId] = useState<string | null>(null)
  const [recordings, setRecordings] = useState<RecordingData[]>([])

  const startRecording = useCallback(() => {
    if (!stream) {
      console.error("[v0] No stream available for recording")
      return
    }

    try {
      const recordingId = recordingService.startRecording(meetingId, stream)
      setCurrentRecordingId(recordingId)
      setIsRecording(true)
      console.log("[v0] Recording started via hook")
    } catch (error) {
      console.error("[v0] Failed to start recording:", error)
    }
  }, [meetingId, stream])

  const stopRecording = useCallback(() => {
    if (!currentRecordingId) return

    const recording = recordingService.stopRecording(currentRecordingId)
    if (recording) {
      setRecordings((prev) => [...prev, recording])
      setIsRecording(false)
      setCurrentRecordingId(null)
      console.log("[v0] Recording stopped via hook")
    }
  }, [currentRecordingId])

  const downloadRecording = useCallback((recordingId: string) => {
    recordingService.downloadRecording(recordingId)
  }, [])

  return {
    isRecording,
    currentRecordingId,
    recordings,
    startRecording,
    stopRecording,
    downloadRecording,
  }
}
