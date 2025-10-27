"use client"

import { useState, useEffect } from "react"
import OnboardingPage from "@/components/onboarding-page"
import DashboardPage from "@/components/dashboard-page"
import { dataSync } from "@/lib/data-sync"

export default function Home() {
  const [user, setUser] = useState<{ nickname: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load user from localStorage
    const saved = localStorage.getItem("haven_user")
    if (saved) {
      try {
        setUser(JSON.parse(saved))
      } catch (e) {
        console.error("Failed to load user:", e)
      }
    }
    setIsLoading(false)

    // Subscribe to user changes from other tabs
    const unsubscribe = dataSync.subscribe("haven_user", (data) => {
      if (data) {
        setUser(data)
      } else {
        setUser(null)
      }
    })

    return unsubscribe
  }, [])

  const handleOnboard = (nickname: string) => {
    const userData = { nickname }
    setUser(userData)
    dataSync.setData("haven_user", userData)
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading HAVEN...</p>
        </div>
      </main>
    )
  }

  if (!user) {
    return <OnboardingPage onOnboard={handleOnboard} />
  }

  return <DashboardPage user={user} />
}
