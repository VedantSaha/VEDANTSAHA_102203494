"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Users, Lock, Unlock, Trash2, Volume2, VolumeX } from "lucide-react"
import { adminService } from "@/lib/admin-service"
import type { RemoteParticipant } from "@/hooks/use-webrtc"

interface AdminPanelProps {
  participants: RemoteParticipant[]
  isAdmin: boolean
  adminId: string
  isMeetingLocked: boolean
  onToggleLock: () => void
}

export function AdminPanel({ participants, isAdmin, adminId, isMeetingLocked, onToggleLock }: AdminPanelProps) {
  if (!isAdmin) return null

  const handleMuteParticipant = (participantId: string) => {
    adminService.muteParticipant(participantId, adminId)
  }

  const handleRemoveParticipant = (participantId: string) => {
    adminService.removeParticipant(participantId, adminId)
  }

  return (
    <Card className="bg-card border-border p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-card-foreground">Admin Controls</h3>
      </div>

      {/* Meeting Lock */}
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Meeting Status</p>
        <Button
          onClick={onToggleLock}
          variant={isMeetingLocked ? "destructive" : "outline"}
          size="sm"
          className="w-full justify-start gap-2"
        >
          {isMeetingLocked ? (
            <>
              <Lock className="w-4 h-4" />
              Unlock Meeting
            </>
          ) : (
            <>
              <Unlock className="w-4 h-4" />
              Lock Meeting
            </>
          )}
        </Button>
      </div>

      {/* Participants Management */}
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Participants ({participants.length})</p>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {participants.map((participant) => (
            <div key={participant.id} className="flex items-center justify-between bg-secondary/30 p-2 rounded text-sm">
              <span className="text-foreground truncate">{participant.name}</span>
              <div className="flex gap-1">
                <Button
                  onClick={() => handleMuteParticipant(participant.id)}
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  title={participant.isMuted ? "Unmute" : "Mute"}
                >
                  {participant.isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                </Button>
                <Button
                  onClick={() => handleRemoveParticipant(participant.id)}
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                  title="Remove participant"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
