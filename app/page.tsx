"use client"

import { useState } from "react"
import { LandingPage } from "@/components/landing-page"
import { MeetingRoom } from "@/components/meeting-room"

export default function Home() {
  const [currentPage, setCurrentPage] = useState<"landing" | "meeting">("landing")
  const [meetingId, setMeetingId] = useState<string>("")

  const handleCreateMeeting = () => {
    const id = Math.random().toString(36).substring(2, 11).toUpperCase()
    setMeetingId(id)
    setCurrentPage("meeting")
  }

  const handleJoinMeeting = (id: string) => {
    setMeetingId(id)
    setCurrentPage("meeting")
  }

  const handleLeaveMeeting = () => {
    setCurrentPage("landing")
    setMeetingId("")
  }

  return (
    <main className="min-h-screen bg-background">
      {currentPage === "landing" ? (
        <LandingPage onCreateMeeting={handleCreateMeeting} onJoinMeeting={handleJoinMeeting} />
      ) : (
        <MeetingRoom meetingId={meetingId} onLeaveMeeting={handleLeaveMeeting} />
      )}
    </main>
  )
}
