"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Circle, Download, Clock } from "lucide-react"
import type { RecordingData } from "@/lib/recording-service"

interface RecordingPanelProps {
  isRecording: boolean
  recordings: RecordingData[]
  onStartRecording: () => void
  onStopRecording: () => void
  onDownloadRecording: (recordingId: string) => void
}

export function RecordingPanel({
  isRecording,
  recordings,
  onStartRecording,
  onStopRecording,
  onDownloadRecording,
}: RecordingPanelProps) {
  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    }
    return `${seconds}s`
  }

  return (
    <Card className="bg-card border-border p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Circle
          className={`w-5 h-5 ${isRecording ? "fill-destructive text-destructive animate-pulse" : "text-muted-foreground"}`}
        />
        <h3 className="font-semibold text-card-foreground">Recording</h3>
      </div>

      {/* Recording Control */}
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          {isRecording ? "Recording in progress..." : "No active recording"}
        </p>
        <div className="flex gap-2">
          {!isRecording ? (
            <Button onClick={onStartRecording} variant="default" size="sm" className="w-full">
              <Circle className="w-4 h-4 mr-2 fill-current" />
              Start Recording
            </Button>
          ) : (
            <Button onClick={onStopRecording} variant="destructive" size="sm" className="w-full">
              <Circle className="w-4 h-4 mr-2 fill-current" />
              Stop Recording
            </Button>
          )}
        </div>
      </div>

      {/* Recordings List */}
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Saved Recordings ({recordings.length})</p>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {recordings.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No recordings yet</p>
          ) : (
            recordings.map((recording) => (
              <div
                key={recording.recordingId}
                className="flex items-center justify-between bg-secondary/30 p-3 rounded text-sm"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-foreground font-medium truncate">{recording.recordingId}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{formatDuration(recording.duration)}</span>
                  </div>
                </div>
                <Button
                  onClick={() => onDownloadRecording(recording.recordingId)}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 flex-shrink-0"
                  title="Download recording"
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  )
}
