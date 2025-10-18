"use client"

import { Card } from "@/components/ui/card"
import { Mic, MicOff, VideoOff } from "lucide-react"

interface Participant {
  id: string
  name: string
  isMuted: boolean
  isCameraOff: boolean
}

interface ParticipantGridProps {
  participants: Participant[]
}

export function ParticipantGrid({ participants }: ParticipantGridProps) {
  const gridCols = participants.length === 1 ? "grid-cols-1" : participants.length <= 2 ? "grid-cols-2" : "grid-cols-3"

  return (
    <div className="flex-1 p-4 overflow-auto">
      <div className={`grid ${gridCols} gap-4 auto-rows-max`}>
        {participants.map((participant) => (
          <Card key={participant.id} className="relative bg-card border-border overflow-hidden aspect-video">
            {/* Video Placeholder */}
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              {participant.isCameraOff ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 rounded-full bg-primary/30 flex items-center justify-center">
                    <VideoOff className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">{participant.name}</p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">{participant.name}</p>
                </div>
              )}
            </div>

            {/* Status Indicators */}
            <div className="absolute bottom-3 left-3 flex gap-2">
              {participant.isMuted ? (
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
            <div className="absolute top-3 left-3 bg-black/50 px-2 py-1 rounded text-xs text-white font-medium">
              {participant.name}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
