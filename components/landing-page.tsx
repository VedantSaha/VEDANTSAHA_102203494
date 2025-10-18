"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Video, Users, Share2, Lock } from "lucide-react"

interface LandingPageProps {
  onCreateMeeting: () => void
  onJoinMeeting: (id: string) => void
}

export function LandingPage({ onCreateMeeting, onJoinMeeting }: LandingPageProps) {
  const [meetingId, setMeetingId] = useState("")
  const [error, setError] = useState("")

  const handleJoin = () => {
    if (!meetingId.trim()) {
      setError("Please enter a meeting ID")
      return
    }
    setError("")
    onJoinMeeting(meetingId)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Video className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">VideoCall</h1>
          </div>
          <p className="text-muted-foreground">Connect with anyone, anywhere</p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-card border-border p-3 text-center space-y-2">
            <Users className="w-5 h-5 text-primary mx-auto" />
            <p className="text-xs font-medium text-foreground">Multi-party</p>
          </Card>
          <Card className="bg-card border-border p-3 text-center space-y-2">
            <Share2 className="w-5 h-5 text-primary mx-auto" />
            <p className="text-xs font-medium text-foreground">Screen Share</p>
          </Card>
          <Card className="bg-card border-border p-3 text-center space-y-2">
            <Lock className="w-5 h-5 text-primary mx-auto" />
            <p className="text-xs font-medium text-foreground">Secure</p>
          </Card>
          <Card className="bg-card border-border p-3 text-center space-y-2">
            <Video className="w-5 h-5 text-primary mx-auto" />
            <p className="text-xs font-medium text-foreground">HD Video</p>
          </Card>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button onClick={onCreateMeeting} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
            Create New Meeting
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or join existing</span>
            </div>
          </div>

          <div className="space-y-2">
            <Input
              placeholder="Enter meeting ID"
              value={meetingId}
              onChange={(e) => {
                setMeetingId(e.target.value)
                setError("")
              }}
              onKeyPress={(e) => e.key === "Enter" && handleJoin()}
              className="bg-input border-border text-foreground placeholder:text-muted-foreground"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            <Button
              onClick={handleJoin}
              variant="outline"
              className="w-full border-border text-foreground hover:bg-secondary bg-transparent"
            >
              Join Meeting
            </Button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          Your meetings are encrypted and secure. No account required.
        </p>
      </div>
    </div>
  )
}
