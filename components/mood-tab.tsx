"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"

interface MoodEntry {
  id: string
  user: string
  mood: string
  note: string
  timestamp: number
}

interface MoodTabProps {
  user: { nickname: string }
}

const MOODS = [
  { emoji: "😴", label: "Exhausted", color: "bg-blue-500/20 border-blue-500/30" },
  { emoji: "😔", label: "Struggling", color: "bg-purple-500/20 border-purple-500/30" },
  { emoji: "😐", label: "Neutral", color: "bg-gray-500/20 border-gray-500/30" },
  { emoji: "🙂", label: "Good", color: "bg-green-500/20 border-green-500/30" },
  { emoji: "😊", label: "Great", color: "bg-emerald-500/20 border-emerald-500/30" },
  { emoji: "🤩", label: "Amazing", color: "bg-yellow-500/20 border-yellow-500/30" },
]

export default function MoodTab({ user }: MoodTabProps) {
  const [moods, setMoods] = useState<MoodEntry[]>([])
  const [userMood, setUserMood] = useState<string | null>(null)
  const [moodNote, setMoodNote] = useState("")
  const [showNoteInput, setShowNoteInput] = useState(false)
  const [selectedMoodForNote, setSelectedMoodForNote] = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem("haven_moods")
    if (saved) {
      setMoods(JSON.parse(saved))
    }

    const userMoodSaved = localStorage.getItem(`haven_mood_${user.nickname}`)
    if (userMoodSaved) {
      setUserMood(userMoodSaved)
    }
  }, [user.nickname])

  const handleMoodSelect = (mood: string) => {
    setUserMood(mood)
    setSelectedMoodForNote(mood)
    setShowNoteInput(true)
    setMoodNote("")
  }

  const handleSubmitMood = () => {
    if (!selectedMoodForNote) return

    localStorage.setItem(`haven_mood_${user.nickname}`, selectedMoodForNote)

    const entry: MoodEntry = {
      id: Date.now().toString(),
      user: user.nickname,
      mood: selectedMoodForNote,
      note: moodNote.trim(),
      timestamp: Date.now(),
    }

    const updated = [entry, ...moods]
    setMoods(updated)
    localStorage.setItem("haven_moods", JSON.stringify(updated))

    setShowNoteInput(false)
    setMoodNote("")
    setSelectedMoodForNote(null)
  }

  const formatTime = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "just now"
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  const moodCounts = MOODS.reduce(
    (acc, moodObj) => {
      acc[moodObj.emoji] = moods.filter((m) => m.mood === moodObj.emoji).length
      return acc
    },
    {} as Record<string, number>,
  )

  const userMoodEntries = moods.filter((m) => m.user === user.nickname)
  const todayMoodEntries = userMoodEntries.filter((m) => {
    const today = new Date()
    const entryDate = new Date(m.timestamp)
    return (
      today.getFullYear() === entryDate.getFullYear() &&
      today.getMonth() === entryDate.getMonth() &&
      today.getDate() === entryDate.getDate()
    )
  })

  const getMoodLabel = (emoji: string) => {
    return MOODS.find((m) => m.emoji === emoji)?.label || "Unknown"
  }

  const getMoodColor = (emoji: string) => {
    return MOODS.find((m) => m.emoji === emoji)?.color || ""
  }

  const averageMoodScore = () => {
    if (userMoodEntries.length === 0) return 0
    const moodValues: Record<string, number> = {
      "😴": 1,
      "😔": 2,
      "😐": 3,
      "🙂": 4,
      "😊": 5,
      "🤩": 6,
    }
    const sum = userMoodEntries.reduce((acc, entry) => acc + (moodValues[entry.mood] || 0), 0)
    return (sum / userMoodEntries.length).toFixed(1)
  }

  return (
    <div className="space-y-6">
      {/* Current Mood Section */}
      <Card className="p-6 bg-card border-border">
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-foreground mb-4">How are you feeling right now?</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {MOODS.map((moodObj) => (
                <Button
                  key={moodObj.emoji}
                  onClick={() => handleMoodSelect(moodObj.emoji)}
                  variant={userMood === moodObj.emoji ? "default" : "outline"}
                  className={`h-16 flex flex-col items-center justify-center gap-1 ${
                    userMood === moodObj.emoji
                      ? "bg-primary text-primary-foreground border-primary"
                      : `border-border hover:bg-muted/50 ${getMoodColor(moodObj.emoji)}`
                  }`}
                  title={moodObj.label}
                >
                  <span className="text-2xl">{moodObj.emoji}</span>
                  <span className="text-xs hidden sm:inline">{moodObj.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Note Input */}
          {showNoteInput && selectedMoodForNote && (
            <div className="border-t border-border pt-4 space-y-3">
              <div>
                <label htmlFor="mood-note" className="block text-sm font-medium text-foreground mb-2">
                  Add a note (optional)
                </label>
                <Textarea
                  id="mood-note"
                  placeholder="What's on your mind? What triggered this mood? What do you need right now?"
                  value={moodNote}
                  onChange={(e) => setMoodNote(e.target.value)}
                  maxLength={200}
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground min-h-20 resize-none"
                />
                <p className="text-xs text-muted-foreground mt-2">{moodNote.length}/200 characters</p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSubmitMood}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Save Check-in
                </Button>
                <Button
                  onClick={() => {
                    setShowNoteInput(false)
                    setMoodNote("")
                    setSelectedMoodForNote(null)
                  }}
                  variant="outline"
                  className="border-border text-foreground hover:bg-muted/50"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Your Mood Stats */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-semibold text-foreground mb-4">Your Mood Insights</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-muted/30 rounded p-4 text-center">
            <p className="text-2xl font-bold text-primary">{userMoodEntries.length}</p>
            <p className="text-xs text-muted-foreground">Total Check-ins</p>
          </div>
          <div className="bg-muted/30 rounded p-4 text-center">
            <p className="text-2xl font-bold text-accent">{todayMoodEntries.length}</p>
            <p className="text-xs text-muted-foreground">Today</p>
          </div>
          <div className="bg-muted/30 rounded p-4 text-center">
            <p className="text-2xl font-bold text-secondary">{averageMoodScore()}</p>
            <p className="text-xs text-muted-foreground">Avg Score</p>
          </div>
        </div>
      </Card>

      {/* Community Mood */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-semibold text-foreground mb-4">Community Mood</h3>
        <div className="space-y-3">
          {MOODS.map((moodObj) => (
            <div key={moodObj.emoji} className="flex items-center gap-3">
              <span className="text-2xl w-8">{moodObj.emoji}</span>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-foreground">{moodObj.label}</span>
                  <span className="text-xs text-muted-foreground">{moodCounts[moodObj.emoji]}</span>
                </div>
                <div className="bg-muted rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all"
                    style={{
                      width: `${Math.max(5, (moodCounts[moodObj.emoji] / Math.max(1, moods.length)) * 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Check-ins with Notes */}
      <Card className="p-6 bg-card border-border">
        <h3 className="font-semibold text-foreground mb-4">Your Recent Check-ins</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {userMoodEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No check-ins yet. Start tracking your mood!
            </p>
          ) : (
            userMoodEntries.slice(0, 15).map((entry) => (
              <div key={entry.id} className={`border rounded-lg p-3 ${getMoodColor(entry.mood)}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{entry.mood}</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{getMoodLabel(entry.mood)}</p>
                      <p className="text-xs text-muted-foreground">{formatTime(entry.timestamp)}</p>
                    </div>
                  </div>
                </div>
                {entry.note && <p className="text-sm text-foreground ml-10 italic">{entry.note}</p>}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}
