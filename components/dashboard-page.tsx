"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import FeedTab from "@/components/feed-tab"
import FocusRoomTab from "@/components/focus-room-tab"
import BuddyTab from "@/components/buddy-tab"
import MoodTab from "@/components/mood-tab"
import { dataSync } from "@/lib/data-sync"

interface DashboardPageProps {
  user: { nickname: string }
}

export default function DashboardPage({ user }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState("feed")
  const [isSyncing, setIsSyncing] = useState(false)

  useEffect(() => {
    // Show sync indicator when data changes
    const handleSync = () => {
      setIsSyncing(true)
      const timer = setTimeout(() => setIsSyncing(false), 500)
      return () => clearTimeout(timer)
    }

    const unsubscribePosts = dataSync.subscribe("haven_posts", handleSync)
    const unsubscribeSessions = dataSync.subscribe("haven_sessions", handleSync)
    const unsubscribeMoods = dataSync.subscribe("haven_moods", handleSync)
    const unsubscribeBuddy = dataSync.subscribe("haven_buddy_pair", handleSync)

    return () => {
      unsubscribePosts()
      unsubscribeSessions()
      unsubscribeMoods()
      unsubscribeBuddy()
    }
  }, [])

  const handleLogout = () => {
    dataSync.setData("haven_user", null)
    localStorage.removeItem("haven_user")
    window.location.reload()
  }

  return (
    <main className="min-h-screen warm-gradient traditional-pattern">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 border-b border-border/50 backdrop-blur-sm calm-shadow">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 organic-shape bg-primary/20 warm-glow flex items-center justify-center">
              <span className="text-2xl">🏠</span>
            </div>
            <div>
              <h1 className="font-bold text-foreground text-xl traditional-text-shadow">HAVEN</h1>
              <p className="text-sm text-muted-foreground">Welcome, {user.nickname}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isSyncing && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
                <span>Syncing...</span>
              </div>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground organic-shape hover:bg-primary/10 transition-colors duration-300"
            >
              Leave
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-card/80 border border-border/50 calm-shadow organic-shape">
            <TabsTrigger value="feed" className="text-xs sm:text-sm organic-shape data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:traditional-text-shadow transition-all duration-300">
              Feed
            </TabsTrigger>
            <TabsTrigger value="focus" className="text-xs sm:text-sm organic-shape data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:traditional-text-shadow transition-all duration-300">
              Focus
            </TabsTrigger>
            <TabsTrigger value="buddy" className="text-xs sm:text-sm organic-shape data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:traditional-text-shadow transition-all duration-300">
              Buddy
            </TabsTrigger>
            <TabsTrigger value="mood" className="text-xs sm:text-sm organic-shape data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:traditional-text-shadow transition-all duration-300">
              Mood
            </TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="mt-6">
            <FeedTab user={user} />
          </TabsContent>

          <TabsContent value="focus" className="mt-6">
            <FocusRoomTab user={user} />
          </TabsContent>

          <TabsContent value="buddy" className="mt-6">
            <BuddyTab user={user} />
          </TabsContent>

          <TabsContent value="mood" className="mt-6">
            <MoodTab user={user} />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
