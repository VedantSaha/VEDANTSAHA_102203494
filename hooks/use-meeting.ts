"use client"

import { useEffect, useState, useCallback } from "react"
import { meetingService, type Meeting, type MeetingParticipant } from "@/lib/meeting-service"

interface UseMeetingOptions {
  meetingId: string
}

export function useMeeting({ meetingId }: UseMeetingOptions) {
  const [meeting, setMeeting] = useState<Meeting | undefined>()

  useEffect(() => {
    const initialMeeting = meetingService.getMeeting(meetingId)
    if (initialMeeting) {
      setMeeting(initialMeeting)
    }

    const unsubscribe = meetingService.subscribe(meetingId, (updatedMeeting) => {
      setMeeting(updatedMeeting)
    })

    return unsubscribe
  }, [meetingId])

  const startMeeting = useCallback(() => {
    meetingService.startMeeting(meetingId)
  }, [meetingId])

  const endMeeting = useCallback(() => {
    meetingService.endMeeting(meetingId)
  }, [meetingId])

  const addParticipant = useCallback(
    (participant: MeetingParticipant) => {
      meetingService.addParticipant(meetingId, participant)
    },
    [meetingId],
  )

  const removeParticipant = useCallback(
    (participantId: string) => {
      meetingService.removeParticipant(meetingId, participantId)
    },
    [meetingId],
  )

  const updateParticipant = useCallback(
    (participantId: string, updates: Partial<MeetingParticipant>) => {
      meetingService.updateParticipant(meetingId, participantId, updates)
    },
    [meetingId],
  )

  return {
    meeting,
    startMeeting,
    endMeeting,
    addParticipant,
    removeParticipant,
    updateParticipant,
  }
}
