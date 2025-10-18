"use client"

import { Button } from "@/components/ui/button"
import { Mic, MicOff, Video, VideoOff, Share2, MessageSquare, LogOut, Circle } from "lucide-react"

interface ControlBarProps {
  isMicOn: boolean
  isCameraOn: boolean
  isScreenSharing: boolean
  isRecording?: boolean
  onToggleMic: () => void
  onToggleCamera: () => void
  onToggleScreenShare: () => void
  onToggleRecording?: () => void
  onShowChat: () => void
  onLeaveMeeting: () => void
}

export function ControlBar({
  isMicOn,
  isCameraOn,
  isScreenSharing,
  isRecording = false,
  onToggleMic,
  onToggleCamera,
  onToggleScreenShare,
  onToggleRecording,
  onShowChat,
  onLeaveMeeting,
}: ControlBarProps) {
  return (
    <div className="bg-card border-t border-border px-4 py-3 flex items-center justify-center gap-3">
      {/* Microphone */}
      <Button
        onClick={onToggleMic}
        variant={isMicOn ? "default" : "destructive"}
        size="lg"
        className="rounded-full w-12 h-12 p-0"
        title={isMicOn ? "Mute microphone" : "Unmute microphone"}
      >
        {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
      </Button>

      {/* Camera */}
      <Button
        onClick={onToggleCamera}
        variant={isCameraOn ? "default" : "destructive"}
        size="lg"
        className="rounded-full w-12 h-12 p-0"
        title={isCameraOn ? "Turn off camera" : "Turn on camera"}
      >
        {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
      </Button>

      {/* Screen Share */}
      <Button
        onClick={onToggleScreenShare}
        variant={isScreenSharing ? "default" : "outline"}
        size="lg"
        className="rounded-full w-12 h-12 p-0"
        title={isScreenSharing ? "Stop sharing screen" : "Share screen"}
      >
        <Share2 className="w-5 h-5" />
      </Button>

      {onToggleRecording && (
        <Button
          onClick={onToggleRecording}
          variant={isRecording ? "destructive" : "outline"}
          size="lg"
          className="rounded-full w-12 h-12 p-0"
          title={isRecording ? "Stop recording" : "Start recording"}
        >
          <Circle className={`w-5 h-5 ${isRecording ? "fill-current" : ""}`} />
        </Button>
      )}

      {/* Chat */}
      <Button
        onClick={onShowChat}
        variant="outline"
        size="lg"
        className="rounded-full w-12 h-12 p-0 bg-transparent"
        title="Toggle chat"
      >
        <MessageSquare className="w-5 h-5" />
      </Button>

      {/* Leave Meeting */}
      <Button
        onClick={onLeaveMeeting}
        variant="destructive"
        size="lg"
        className="rounded-full w-12 h-12 p-0"
        title="Leave meeting"
      >
        <LogOut className="w-5 h-5" />
      </Button>
    </div>
  )
}
