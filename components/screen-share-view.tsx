"use client"

import { useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Monitor, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ScreenShareViewProps {
  stream: MediaStream | null
  participantName: string
  onClose?: () => void
}

export function ScreenShareView({ stream, participantName, onClose }: ScreenShareViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  if (!stream) return null

  return (
    <Card className="relative bg-card border-border overflow-hidden w-full h-full">
      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain bg-black" />

      {/* Header */}
      <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/50 px-3 py-2 rounded">
        <Monitor className="w-4 h-4 text-primary" />
        <span className="text-sm text-white font-medium">{participantName} is sharing</span>
      </div>

      {/* Close Button */}
      {onClose && (
        <Button
          onClick={onClose}
          variant="ghost"
          size="sm"
          className="absolute top-3 right-3 h-8 w-8 p-0 bg-black/50 hover:bg-black/70"
        >
          <X className="w-4 h-4 text-white" />
        </Button>
      )}
    </Card>
  )
}
