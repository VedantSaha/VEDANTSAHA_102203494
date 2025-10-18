"use client"

import { useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Mic, MicOff, VideoOff } from "lucide-react"

interface VideoStreamProps {
  stream: MediaStream | null
  name: string
  isMuted: boolean
  isCameraOff: boolean
  isLocal?: boolean
}

export function VideoStream({ stream, name, isMuted, isCameraOff, isLocal }: VideoStreamProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  return (
    <Card className="relative bg-card border-border overflow-hidden aspect-video">
      {stream && !isCameraOff ? (
        <video ref={videoRef} autoPlay playsInline muted={isLocal} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-full bg-primary/30 flex items-center justify-center">
              <VideoOff className="w-8 h-8 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">{name}</p>
          </div>
        </div>
      )}

      {/* Status Indicators */}
      <div className="absolute bottom-3 left-3 flex gap-2">
        {isMuted ? (
          <div className="bg-destructive/80 p-1.5 rounded-full">
            <MicOff className="w-4 h-4 text-destructive-foreground" />
          </div>
        ) : (
          <div className="bg-primary/80 p-1.5 rounded-full">
            <Mic className="w-4 h-4 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* Name Badge */}
      <div className="absolute top-3 left-3 bg-black/50 px-2 py-1 rounded text-xs text-white font-medium">{name}</div>
    </Card>
  )
}
