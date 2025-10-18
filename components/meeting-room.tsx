"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Users } from "lucide-react"
import { useWebRTC } from "@/hooks/use-webrtc"
import { useChat } from "@/hooks/use-chat"
import { useMeeting } from "@/hooks/use-meeting"
import { useScreenShare } from "@/hooks/use-screen-share"
import { useRecording } from "@/hooks/use-recording"
import { signalingService } from "@/lib/signaling"
import { meetingService } from "@/lib/meeting-service"
import { screenShareService } from "@/lib/screen-share-service"
import { VideoStream } from "./video-stream"
import { ChatPanel } from "./chat-panel"
import { ControlBar } from "./control-bar"
import { AdminPanel } from "./admin-panel"
import { ScreenShareView } from "./screen-share-view"
import { RecordingPanel } from "./recording-panel"

interface MeetingRoomProps {
  meetingId: string
  onLeaveMeeting: () => void
}

export function MeetingRoom({ meetingId, onLeaveMeeting }: MeetingRoomProps) {
  const [showChat, setShowChat] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [showRecordings, setShowRecordings] = useState(false)
  const [newMessage, setNewMessage] = useState("")
  const [isMeetingLocked, setIsMeetingLocked] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [activeScreenShare, setActiveScreenShare] = useState<any>(null)

  const { localStream, remoteParticipants, isMicOn, isCameraOn, toggleMic, toggleCamera, participantId, stopAllMedia } =
    useWebRTC({
      meetingId,
      userName: "You",
    })

  const { messages, sendMessage } = useChat({
    meetingId,
    participantId,
    userName: "You",
  })

  const { meeting, startMeeting, endMeeting, addParticipant } = useMeeting({ meetingId })

  const { isScreenSharing, screenStream, toggleScreenShare } = useScreenShare(participantId, "You")

  const { isRecording, recordings, startRecording, stopRecording, downloadRecording } = useRecording(
    meetingId,
    localStream,
  )

  // Subscribe to screen shares
  useEffect(() => {
    const unsubscribe = screenShareService.subscribe((shares) => {
      if (shares.length > 0) {
        setActiveScreenShare(shares[0])
      } else {
        setActiveScreenShare(null)
      }
    })
    return unsubscribe
  }, [])

  // Initialize meeting on first load
  useEffect(() => {
    if (!meeting) {
      const newMeeting = meetingService.createMeeting(`Meeting ${meetingId}`, "You")
      startMeeting()

      const userRole = meetingService.getParticipantRole(meetingId, participantId)
      setIsAdmin(userRole === "admin")

      addParticipant({
        id: participantId,
        name: "You",
        joinedAt: new Date(),
        leftAt: null,
        isMuted: !isMicOn,
        isCameraOff: !isCameraOn,
        role: userRole,
      })
    }
  }, [])

  // Simulate peer discovery
  useEffect(() => {
    const timer = setTimeout(() => {
      signalingService.simulatePeerDiscovery(meetingId, "peer-1")
    }, 2000)

    return () => clearTimeout(timer)
  }, [meetingId])

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      sendMessage(newMessage)
      setNewMessage("")
    }
  }

  const handleLeaveMeeting = () => {
    console.log("[v0] Leaving meeting, stopping all media")

    if (isRecording) {
      stopRecording()
    }

    stopAllMedia()

    endMeeting()

    onLeaveMeeting()
  }

  const totalParticipants = 1 + remoteParticipants.length

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-primary" />
          <div>
            <h1 className="font-semibold text-card-foreground">Meeting ID: {meetingId}</h1>
            <p className="text-xs text-muted-foreground">{totalParticipants} participants</p>
          </div>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              <Button
                onClick={() => setShowAdmin(!showAdmin)}
                variant={showAdmin ? "default" : "outline"}
                size="sm"
                className="text-xs"
              >
                Admin
              </Button>
              <Button
                onClick={() => setShowRecordings(!showRecordings)}
                variant={showRecordings ? "default" : "outline"}
                size="sm"
                className="text-xs"
              >
                Recordings
              </Button>
            </>
          )}
          <Button
            onClick={() => {
              navigator.clipboard.writeText(meetingId)
            }}
            variant="outline"
            size="sm"
            className="text-xs"
          >
            Copy Link
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden gap-4 p-4">
        {/* Admin Panel */}
        {showAdmin && (
          <div className="w-80">
            <AdminPanel
              participants={remoteParticipants}
              isAdmin={isAdmin}
              adminId={participantId}
              isMeetingLocked={isMeetingLocked}
              onToggleLock={() => setIsMeetingLocked(!isMeetingLocked)}
            />
          </div>
        )}

        {/* Recording Panel */}
        {showRecordings && (
          <div className="w-80">
            <RecordingPanel
              isRecording={isRecording}
              recordings={recordings}
              onStartRecording={startRecording}
              onStopRecording={stopRecording}
              onDownloadRecording={downloadRecording}
            />
          </div>
        )}

        {/* Main Video Area */}
        <div className="flex-1 flex flex-col">
          {/* Screen Share View */}
          {activeScreenShare && (
            <div className="flex-1 mb-4">
              <ScreenShareView
                stream={activeScreenShare.stream}
                participantName={activeScreenShare.participantName}
                onClose={() => setActiveScreenShare(null)}
              />
            </div>
          )}

          {/* Video Grid */}
          <div className={`${activeScreenShare ? "h-32" : "flex-1"} overflow-auto`}>
            <div
              className={`grid ${totalParticipants === 1 ? "grid-cols-1" : totalParticipants <= 2 ? "grid-cols-2" : "grid-cols-3"} gap-4`}
            >
              {/* Local Stream */}
              <VideoStream stream={localStream} name="You" isMuted={!isMicOn} isCameraOff={!isCameraOn} isLocal />

              {/* Remote Streams */}
              {remoteParticipants.map((participant) => (
                <VideoStream
                  key={participant.id}
                  stream={participant.stream}
                  name={participant.name}
                  isMuted={participant.isMuted}
                  isCameraOff={participant.isCameraOff}
                />
              ))}
            </div>
          </div>

          {/* Control Bar */}
          <ControlBar
            isMicOn={isMicOn}
            isCameraOn={isCameraOn}
            isScreenSharing={isScreenSharing}
            isRecording={isRecording}
            onToggleMic={toggleMic}
            onToggleCamera={toggleCamera}
            onToggleScreenShare={toggleScreenShare}
            onToggleRecording={isRecording ? stopRecording : startRecording}
            onShowChat={() => setShowChat(!showChat)}
            onLeaveMeeting={handleLeaveMeeting}
          />
        </div>

        {/* Chat Panel */}
        {showChat && (
          <ChatPanel
            messages={messages}
            newMessage={newMessage}
            onNewMessageChange={setNewMessage}
            onSendMessage={handleSendMessage}
          />
        )}
      </div>
    </div>
  )
}
