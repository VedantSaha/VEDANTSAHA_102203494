"use client"

import { useCallback, useRef, useState, useEffect } from "react"
import { screenShareService } from "@/lib/screen-share-service"

export function useScreenShare(participantId: string, participantName: string) {
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null)
  const screenStreamRef = useRef<MediaStream | null>(null)

  const startScreenShare = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: "always" },
        audio: false,
      })

      screenStreamRef.current = stream
      setScreenStream(stream)
      setIsScreenSharing(true)

      screenShareService.addScreenShare(participantId, participantName, stream)

      // Handle when user stops sharing via browser UI
      stream.getTracks()[0].onended = () => {
        stopScreenShare()
      }

      console.log("[v0] Screen share started")
    } catch (error) {
      if ((error as Error).name !== "NotAllowedError") {
        console.error("[v0] Failed to start screen share:", error)
      }
    }
  }, [participantId, participantName])

  const stopScreenShare = useCallback(() => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop())
      screenStreamRef.current = null
    }
    setScreenStream(null)
    setIsScreenSharing(false)
    screenShareService.removeScreenShare(participantId)
    console.log("[v0] Screen share stopped")
  }, [participantId])

  const toggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      stopScreenShare()
    } else {
      await startScreenShare()
    }
  }, [isScreenSharing, startScreenShare, stopScreenShare])

  useEffect(() => {
    return () => {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  return {
    isScreenSharing,
    screenStream,
    startScreenShare,
    stopScreenShare,
    toggleScreenShare,
  }
}
