"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface FocusSession {
  id: string
  user: string
  duration: number
  startTime: number
  endTime?: number
  isActive: boolean
  completed: boolean
}

interface FocusRoomTabProps {
  user: { nickname: string }
}

const PRESET_DURATIONS = [
  { label: "5 min", value: 5 },
  { label: "25 min (Pomodoro)", value: 25 },
  { label: "45 min", value: 45 },
  { label: "90 min", value: 90 },
]

export default function FocusRoomTab({ user }: FocusRoomTabProps) {
  const [sessions, setSessions] = useState<FocusSession[]>([])
  const [userSession, setUserSession] = useState<FocusSession | null>(null)
  const [duration, setDuration] = useState("25")
  const [timeLeft, setTimeLeft] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  // Load sessions from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("haven_sessions")
    if (saved) {
      setSessions(JSON.parse(saved))
    }
    const userSaved = localStorage.getItem("haven_user_session")
    if (userSaved) {
      const session = JSON.parse(userSaved)
      setUserSession(session)
      if (session.isActive) {
        const elapsed = Math.floor((Date.now() - session.startTime) / 1000)
        const remaining = Math.max(0, session.duration * 60 - elapsed)
        setTimeLeft(remaining)
        setIsRunning(remaining > 0)
      }
    }
  }, [])

  // Timer effect
  useEffect(() => {
    if (!isRunning || timeLeft <= 0 || isPaused) return

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false)
          playNotification()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning, timeLeft, isPaused])

  const playNotification = () => {
    // Create a simple beep sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = "sine"

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (e) {
      console.log("Audio notification not available")
    }
  }

  const handleStartSession = (durationMinutes?: number) => {
    const finalDuration = durationMinutes || Number.parseInt(duration)
    const session: FocusSession = {
      id: Date.now().toString(),
      user: user.nickname,
      duration: finalDuration,
      startTime: Date.now(),
      isActive: true,
      completed: false,
    }

    setUserSession(session)
    setTimeLeft(finalDuration * 60)
    setIsRunning(true)
    setIsPaused(false)
    localStorage.setItem("haven_user_session", JSON.stringify(session))

    const updated = [...sessions, session]
    setSessions(updated)
    localStorage.setItem("haven_sessions", JSON.stringify(updated))
  }

  const handlePauseResume = () => {
    setIsPaused(!isPaused)
  }

  const handleEndSession = () => {
    if (userSession) {
      const completed = timeLeft === 0
      const updated = sessions.map((s) =>
        s.id === userSession.id ? { ...s, isActive: false, completed, endTime: Date.now() } : s,
      )
      setSessions(updated)
      localStorage.setItem("haven_sessions", JSON.stringify(updated))
    }

    setIsRunning(false)
    setIsPaused(false)
    setUserSession(null)
    setTimeLeft(0)
    localStorage.removeItem("haven_user_session")
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const activeSessions = sessions.filter((s) => s.isActive)
  const completedSessions = sessions.filter((s) => s.completed && s.user === user.nickname)
  const totalFocusTime = completedSessions.reduce((sum, s) => sum + s.duration, 0)

  const progressPercent = userSession ? ((userSession.duration * 60 - timeLeft) / (userSession.duration * 60)) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Your Session */}
      {userSession && isRunning ? (
        <Card className="p-8 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30">
          <div className="text-center space-y-6">
            {/* Timer Display */}
            <div>
              <p className="text-sm text-muted-foreground mb-4">Your Focus Session</p>
              <div className="text-7xl font-bold text-primary font-mono mb-4">{formatTime(timeLeft)}</div>
              <Progress value={progressPercent} className="h-2 mb-4" />
              <p className="text-xs text-muted-foreground">{Math.round(progressPercent)}% complete</p>
            </div>

            {/* Controls */}
            <div className="flex gap-3 justify-center flex-wrap">
              <Button
                onClick={handlePauseResume}
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10 bg-transparent"
              >
                {isPaused ? "Resume" : "Pause"}
              </Button>
              <Button
                onClick={handleEndSession}
                variant="outline"
                className="border-destructive text-destructive hover:bg-destructive/10 bg-transparent"
              >
                End Session
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-6 bg-card border-border">
          <div className="space-y-4">
            {/* Preset Buttons */}
            <div>
              <p className="text-sm font-medium text-foreground mb-3">Quick Start</p>
              <div className="grid grid-cols-2 gap-2">
                {PRESET_DURATIONS.map((preset) => (
                  <Button
                    key={preset.value}
                    onClick={() => handleStartSession(preset.value)}
                    variant="outline"
                    className="border-border hover:bg-primary/10 text-foreground text-sm"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom Duration */}
            <div className="border-t border-border pt-4">
              <label htmlFor="duration" className="block text-sm font-medium text-foreground mb-2">
                Custom Duration (minutes)
              </label>
              <div className="flex gap-2">
                <Input
                  id="duration"
                  type="number"
                  min="5"
                  max="180"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
                <Button
                  onClick={() => handleStartSession()}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                >
                  Start
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Stats */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-semibold text-foreground mb-4">Your Focus Stats</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-muted/30 rounded p-4 text-center">
            <p className="text-2xl font-bold text-primary">{completedSessions.length}</p>
            <p className="text-xs text-muted-foreground">Sessions Completed</p>
          </div>
          <div className="bg-muted/30 rounded p-4 text-center">
            <p className="text-2xl font-bold text-accent">{totalFocusTime}</p>
            <p className="text-xs text-muted-foreground">Total Minutes</p>
          </div>
        </div>
      </Card>

      {/* Active Sessions */}
      <div>
        <h3 className="font-semibold text-foreground mb-4">People Focusing Now ({activeSessions.length})</h3>
        {activeSessions.length === 0 ? (
          <Card className="p-6 text-center bg-card/50 border-border/50">
            <p className="text-muted-foreground">No one is focusing right now. Start a session!</p>
          </Card>
        ) : (
          <div className="grid gap-3">
            {activeSessions.map((session) => (
              <Card key={session.id} className="p-4 bg-card border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{session.user}</p>
                    <p className="text-sm text-muted-foreground">{session.duration} min session</p>
                  </div>
                  <div className="text-right">
                    <div className="w-3 h-3 bg-green-500 rounded-full inline-block mr-2"></div>
                    <span className="text-sm text-muted-foreground">Active</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
