"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

interface BuddyMessage {
  id: string
  sender: string
  content: string
  timestamp: number
}

interface BuddyPair {
  id: string
  user1: string
  user2: string
  pairedAt: number
  messages: BuddyMessage[]
  sharedSessions: number
}

interface BuddyProfile {
  nickname: string
  sessionsCompleted: number
  totalFocusTime: number
  joinedAt: number
}

interface BuddyTabProps {
  user: { nickname: string }
}

const AVAILABLE_USERS = [
  "FocusedFox",
  "MindfulMaven",
  "ProductiveParrot",
  "ZenZebra",
  "DiligentDolphin",
  "PersistentPanda",
  "MotivatedMoose",
  "FocusedPhoenix",
]

export default function BuddyTab({ user }: BuddyTabProps) {
  const [buddyPair, setBuddyPair] = useState<BuddyPair | null>(null)
  const [messages, setMessages] = useState<BuddyMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [buddyProfile, setBuddyProfile] = useState<BuddyProfile | null>(null)
  const [showChat, setShowChat] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("haven_buddy_pair")
    if (saved) {
      const pair = JSON.parse(saved)
      setBuddyPair(pair)
      setMessages(pair.messages || [])
    }

    const profileSaved = localStorage.getItem(`haven_profile_${user.nickname}`)
    if (profileSaved) {
      setBuddyProfile(JSON.parse(profileSaved))
    } else {
      const newProfile: BuddyProfile = {
        nickname: user.nickname,
        sessionsCompleted: 0,
        totalFocusTime: 0,
        joinedAt: Date.now(),
      }
      setBuddyProfile(newProfile)
      localStorage.setItem(`haven_profile_${user.nickname}`, JSON.stringify(newProfile))
    }
  }, [user.nickname])

  const handleFindBuddy = () => {
    setIsLoading(true)
    setTimeout(() => {
      const availableBuddies = AVAILABLE_USERS.filter((u) => u !== user.nickname)
      const randomUser = availableBuddies[Math.floor(Math.random() * availableBuddies.length)]

      const pair: BuddyPair = {
        id: Date.now().toString(),
        user1: user.nickname,
        user2: randomUser,
        pairedAt: Date.now(),
        messages: [],
        sharedSessions: 0,
      }
      setBuddyPair(pair)
      setMessages([])
      setShowChat(false)
      localStorage.setItem("haven_buddy_pair", JSON.stringify(pair))
      setIsLoading(false)
    }, 800)
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !buddyPair) return

    const message: BuddyMessage = {
      id: Date.now().toString(),
      sender: user.nickname,
      content: newMessage.trim(),
      timestamp: Date.now(),
    }

    const updatedMessages = [...messages, message]
    setMessages(updatedMessages)

    const updatedPair = { ...buddyPair, messages: updatedMessages }
    setBuddyPair(updatedPair)
    localStorage.setItem("haven_buddy_pair", JSON.stringify(updatedPair))

    setNewMessage("")
  }

  const handleEndBuddy = () => {
    setBuddyPair(null)
    setMessages([])
    setShowChat(false)
    localStorage.removeItem("haven_buddy_pair")
  }

  const formatTime = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)

    if (minutes < 1) return "just now"
    if (minutes < 60) return `${minutes}m ago`
    return `${hours}h ago`
  }

  const getBuddyName = () => {
    return buddyPair?.user1 === user.nickname ? buddyPair.user2 : buddyPair?.user1
  }

  return (
    <div className="space-y-6">
      {buddyPair ? (
        <>
          {/* Buddy Profile Card */}
          <Card className="p-6 bg-gradient-to-br from-secondary/10 to-accent/10 border-secondary/30">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Your Accountability Buddy</p>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center text-lg font-bold text-secondary">
                      {getBuddyName()?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-lg">{getBuddyName()}</p>
                      <p className="text-xs text-muted-foreground">Paired {formatTime(buddyPair.pairedAt)}</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="w-3 h-3 bg-green-500 rounded-full inline-block mr-2"></div>
                  <span className="text-sm text-muted-foreground">Active</span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-secondary/20">
                <div className="text-center">
                  <p className="text-lg font-bold text-secondary">{buddyPair.sharedSessions}</p>
                  <p className="text-xs text-muted-foreground">Shared Sessions</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-accent">{messages.length}</p>
                  <p className="text-xs text-muted-foreground">Messages</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Chat Section */}
          <Card className="p-6 bg-card border-border">
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Buddy Chat</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowChat(!showChat)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  {showChat ? "Hide" : "Show"}
                </Button>
              </div>

              {showChat && (
                <>
                  {/* Messages */}
                  <div className="bg-muted/20 rounded-lg p-4 h-64 overflow-y-auto space-y-3 mb-4">
                    {messages.length === 0 ? (
                      <p className="text-center text-sm text-muted-foreground py-8">
                        No messages yet. Start the conversation!
                      </p>
                    ) : (
                      messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.sender === user.nickname ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-xs px-4 py-2 rounded-lg ${
                              msg.sender === user.nickname
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary/20 text-foreground"
                            }`}
                          >
                            <p className="text-sm">{msg.content}</p>
                            <p className="text-xs opacity-70 mt-1">{formatTime(msg.timestamp)}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Message Input */}
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <Input
                      placeholder="Send a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      maxLength={100}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground text-sm"
                    />
                    <Button
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      Send
                    </Button>
                  </form>
                </>
              )}
            </div>
          </Card>

          {/* Buddy Tips */}
          <Card className="p-6 bg-card border-border">
            <h3 className="font-semibold text-foreground mb-4">Buddy Tips</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Check in with your buddy at the start of focus sessions</li>
              <li>• Share your goals and celebrate wins together</li>
              <li>• Send encouragement messages during tough moments</li>
              <li>• Schedule focus sessions together for accountability</li>
              <li>• Be supportive and non-judgmental always</li>
            </ul>
          </Card>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              onClick={handleEndBuddy}
              variant="outline"
              className="flex-1 border-border text-foreground hover:bg-muted/50 bg-transparent"
            >
              Find New Buddy
            </Button>
          </div>
        </>
      ) : (
        <Card className="p-8 text-center bg-card border-border">
          <div className="space-y-6">
            <div>
              <p className="text-3xl mb-3">👥</p>
              <h3 className="font-semibold text-foreground mb-2 text-lg">Find Your Accountability Buddy</h3>
              <p className="text-muted-foreground text-sm">
                Get paired with someone for mutual support, body doubling, and shared focus sessions
              </p>
            </div>

            {/* Why Buddy System */}
            <div className="bg-muted/30 rounded-lg p-4 text-left space-y-2">
              <p className="text-xs font-semibold text-foreground">Benefits of having a buddy:</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Increased accountability and motivation</li>
                <li>• Real-time support and encouragement</li>
                <li>• Shared focus sessions for body doubling</li>
                <li>• Community connection and friendship</li>
              </ul>
            </div>

            <Button
              onClick={handleFindBuddy}
              disabled={isLoading}
              className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
            >
              {isLoading ? "Finding Your Buddy..." : "Find a Buddy"}
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
