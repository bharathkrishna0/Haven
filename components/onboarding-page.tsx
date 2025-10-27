"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

interface OnboardingPageProps {
  onOnboard: (nickname: string) => void
}

export default function OnboardingPage({ onOnboard }: OnboardingPageProps) {
  const [nickname, setNickname] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (nickname.trim()) {
      setIsLoading(true)
      setTimeout(() => {
        onOnboard(nickname.trim())
      }, 300)
    }
  }

  return (
    <main className="min-h-screen warm-gradient traditional-pattern flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 organic-shape bg-primary/20 warm-glow mb-4 traditional-border">
              <span className="text-4xl">🏠</span>
            </div>
          </div>
          <h1 className="text-5xl font-bold text-foreground mb-4 text-balance traditional-text-shadow">Welcome to HAVEN</h1>
          <p className="text-xl text-muted-foreground text-balance">A safe space for focus, connection, and support</p>
          <div className="mt-4 flex justify-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
            <div className="w-2 h-2 bg-secondary rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
          </div>
        </div>

        {/* Features Preview */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="p-6 text-center bg-card/80 border-border/50 calm-shadow organic-shape hover:scale-105 transition-transform duration-300">
            <div className="text-3xl mb-3">🎯</div>
            <p className="text-sm font-medium text-foreground traditional-text-shadow">Focus Rooms</p>
          </Card>
          <Card className="p-6 text-center bg-card/80 border-border/50 calm-shadow organic-shape hover:scale-105 transition-transform duration-300">
            <div className="text-3xl mb-3">👥</div>
            <p className="text-sm font-medium text-foreground traditional-text-shadow">Buddy System</p>
          </Card>
          <Card className="p-6 text-center bg-card/80 border-border/50 calm-shadow organic-shape hover:scale-105 transition-transform duration-300">
            <div className="text-3xl mb-3">💬</div>
            <p className="text-sm font-medium text-foreground traditional-text-shadow">Community Feed</p>
          </Card>
          <Card className="p-6 text-center bg-card/80 border-border/50 calm-shadow organic-shape hover:scale-105 transition-transform duration-300">
            <div className="text-3xl mb-3">😊</div>
            <p className="text-sm font-medium text-foreground traditional-text-shadow">Mood Check-in</p>
          </Card>
        </div>

        {/* Onboarding Form */}
        <Card className="p-8 bg-card/90 border-border/50 calm-shadow organic-shape">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="nickname" className="block text-sm font-medium text-foreground mb-3 traditional-text-shadow">
                Choose your nickname
              </label>
              <Input
                id="nickname"
                type="text"
                placeholder="e.g., FocusedFox, MindfulMaven"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={20}
                className="bg-input/80 border-border/50 text-foreground placeholder:text-muted-foreground organic-shape calm-shadow focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                autoFocus
              />
              <p className="text-xs text-muted-foreground mt-3">No password needed. Just pick a name and jump in.</p>
            </div>

            <Button
              type="submit"
              disabled={!nickname.trim() || isLoading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 h-auto organic-shape calm-shadow warm-glow hover:scale-105 transition-all duration-300"
            >
              {isLoading ? "Joining..." : "Enter HAVEN"}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border/50">
            <p className="text-xs text-muted-foreground text-center traditional-text-shadow">
              HAVEN is a judgment-free zone. Your privacy is protected.
            </p>
          </div>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-muted-foreground traditional-text-shadow">
          <p>Built with care for the ADHD community</p>
          <div className="mt-2 flex justify-center gap-1">
            <span className="text-primary">●</span>
            <span className="text-accent">●</span>
            <span className="text-secondary">●</span>
          </div>
        </div>
      </div>
    </main>
  )
}
