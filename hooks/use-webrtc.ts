"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { signalingService, type SignalingMessage } from "@/lib/signaling"

export interface RemoteParticipant {
  id: string
  name: string
  stream: MediaStream | null
  isMuted: boolean
  isCameraOff: boolean
}

interface UseWebRTCOptions {
  meetingId: string
  userName: string
  onParticipantJoined?: (participant: RemoteParticipant) => void
  onParticipantLeft?: (participantId: string) => void
}

export function useWebRTC({ meetingId, userName, onParticipantJoined, onParticipantLeft }: UseWebRTCOptions) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteParticipants, setRemoteParticipants] = useState<RemoteParticipant[]>([])
  const [isMicOn, setIsMicOn] = useState(true)
  const [isCameraOn, setIsCameraOn] = useState(true)
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map())
  const participantIdRef = useRef<string>(Math.random().toString(36).substring(7))

  // Initialize local media stream
  useEffect(() => {
    const initializeMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        })
        setLocalStream(stream)
        console.log("[v0] Local media stream initialized")
      } catch (error) {
        console.error("[v0] Failed to get user media:", error)
      }
    }

    initializeMedia()

    return () => {
      localStream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  // Create peer connection
  const createPeerConnection = useCallback(
    (participantId: string) => {
      if (peerConnectionsRef.current.has(participantId)) {
        return peerConnectionsRef.current.get(participantId)!
      }

      const peerConnection = new RTCPeerConnection({
        iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }],
      })

      // Add local stream tracks
      if (localStream) {
        localStream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, localStream)
        })
      }

      // Handle remote stream
      peerConnection.ontrack = (event) => {
        console.log("[v0] Received remote track:", event.track.kind)
        setRemoteParticipants((prev) => {
          const existing = prev.find((p) => p.id === participantId)
          if (existing) {
            return prev.map((p) => (p.id === participantId ? { ...p, stream: event.streams[0] } : p))
          }
          return prev
        })
      }

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          console.log("[v0] Sending ICE candidate")
          signalingService.emit({
            type: "ice-candidate",
            from: participantIdRef.current,
            to: participantId,
            meetingId,
            data: event.candidate,
          })
        }
      }

      // Handle connection state changes
      peerConnection.onconnectionstatechange = () => {
        console.log("[v0] Connection state:", peerConnection.connectionState)
        if (peerConnection.connectionState === "failed" || peerConnection.connectionState === "disconnected") {
          peerConnection.close()
          peerConnectionsRef.current.delete(participantId)
          setRemoteParticipants((prev) => prev.filter((p) => p.id !== participantId))
          onParticipantLeft?.(participantId)
        }
      }

      peerConnectionsRef.current.set(participantId, peerConnection)
      return peerConnection
    },
    [localStream, meetingId, onParticipantLeft],
  )

  // Handle signaling messages
  useEffect(() => {
    const unsubscribeOffer = signalingService.subscribe("offer", async (message: SignalingMessage) => {
      if (message.to !== participantIdRef.current) return

      const peerConnection = createPeerConnection(message.from)
      try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(message.data))
        const answer = await peerConnection.createAnswer()
        await peerConnection.setLocalDescription(answer)

        signalingService.emit({
          type: "answer",
          from: participantIdRef.current,
          to: message.from,
          meetingId,
          data: answer,
        })
      } catch (error) {
        console.error("[v0] Error handling offer:", error)
      }
    })

    const unsubscribeAnswer = signalingService.subscribe("answer", async (message: SignalingMessage) => {
      if (message.to !== participantIdRef.current) return

      const peerConnection = peerConnectionsRef.current.get(message.from)
      if (peerConnection) {
        try {
          await peerConnection.setRemoteDescription(new RTCSessionDescription(message.data))
        } catch (error) {
          console.error("[v0] Error handling answer:", error)
        }
      }
    })

    const unsubscribeIceCandidate = signalingService.subscribe("ice-candidate", async (message: SignalingMessage) => {
      if (message.to !== participantIdRef.current) return

      const peerConnection = peerConnectionsRef.current.get(message.from)
      if (peerConnection && message.data) {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(message.data))
        } catch (error) {
          console.error("[v0] Error adding ICE candidate:", error)
        }
      }
    })

    const unsubscribeParticipantJoined = signalingService.subscribe(
      "participant-joined",
      async (message: SignalingMessage) => {
        if (message.from === "system" && message.data.participantId !== participantIdRef.current) {
          const newParticipant: RemoteParticipant = {
            id: message.data.participantId,
            name: message.data.name,
            stream: null,
            isMuted: false,
            isCameraOff: false,
          }

          setRemoteParticipants((prev) => {
            if (prev.find((p) => p.id === newParticipant.id)) return prev
            return [...prev, newParticipant]
          })

          // Create peer connection and send offer
          const peerConnection = createPeerConnection(message.data.participantId)
          try {
            const offer = await peerConnection.createOffer()
            await peerConnection.setLocalDescription(offer)

            signalingService.emit({
              type: "offer",
              from: participantIdRef.current,
              to: message.data.participantId,
              meetingId,
              data: offer,
            })
          } catch (error) {
            console.error("[v0] Error creating offer:", error)
          }

          onParticipantJoined?.(newParticipant)
        }
      },
    )

    return () => {
      unsubscribeOffer()
      unsubscribeAnswer()
      unsubscribeIceCandidate()
      unsubscribeParticipantJoined()
    }
  }, [createPeerConnection, meetingId, onParticipantJoined])

  // Toggle microphone
  const toggleMic = useCallback(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled
      })
      setIsMicOn((prev) => !prev)
    }
  }, [localStream])

  // Toggle camera
  const toggleCamera = useCallback(async () => {
    if (!localStream) return

    const videoTracks = localStream.getVideoTracks()

    if (isCameraOn) {
      videoTracks.forEach((track) => {
        track.enabled = false
      })
      setIsCameraOn(false)
    } else {
      let enabledTrack = false

      for (const track of videoTracks) {
        if (track.readyState !== "ended") {
          track.enabled = true
          enabledTrack = true
          console.log("[v0] Re-enabled existing video track")
          break
        }
      }

      if (enabledTrack) {
        setIsCameraOn(true)
      } else {
        // All tracks are ended, need to get a new video stream
        try {
          const newStream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } },
          })

          const newVideoTrack = newStream.getVideoTracks()[0]
          if (newVideoTrack) {
            // Replace the old video track with the new one in all peer connections
            peerConnectionsRef.current.forEach((peerConnection) => {
              const sender = peerConnection.getSenders().find((s) => s.track?.kind === "video")
              if (sender) {
                sender.replaceTrack(newVideoTrack)
              }
            })

            // Add the new video track to the local stream
            if (videoTracks.length > 0) {
              localStream.removeTrack(videoTracks[0])
            }
            localStream.addTrack(newVideoTrack)

            setIsCameraOn(true)
            console.log("[v0] Camera re-enabled with new video track")
          }
        } catch (error) {
          console.error("[v0] Failed to get new video stream:", error)
        }
      }
    }
  }, [localStream, isCameraOn])

  const stopAllMedia = useCallback(() => {
    console.log("[v0] Stopping all media tracks and closing connections")

    // Stop all local media tracks
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        track.stop()
        console.log("[v0] Stopped track:", track.kind)
      })
      setLocalStream(null)
    }

    // Close all peer connections
    peerConnectionsRef.current.forEach((pc, participantId) => {
      pc.close()
      console.log("[v0] Closed peer connection with:", participantId)
    })
    peerConnectionsRef.current.clear()

    // Clear remote participants
    setRemoteParticipants([])

    // Reset mic and camera states
    setIsMicOn(true)
    setIsCameraOn(true)
  }, [localStream])

  // Cleanup
  useEffect(() => {
    return () => {
      peerConnectionsRef.current.forEach((pc) => pc.close())
      peerConnectionsRef.current.clear()
    }
  }, [])

  return {
    localStream,
    remoteParticipants,
    isMicOn,
    isCameraOn,
    toggleMic,
    toggleCamera,
    createPeerConnection,
    peerConnections: peerConnectionsRef.current,
    participantId: participantIdRef.current,
    stopAllMedia,
  }
}
