// Real-time data synchronization utility for cross-tab/window sync
export class DataSync {
  private static instance: DataSync
  private listeners: Map<string, Set<(data: any) => void>> = new Map()

  private constructor() {
    this.setupStorageListener()
  }

  static getInstance(): DataSync {
    if (!DataSync.instance) {
      DataSync.instance = new DataSync()
    }
    return DataSync.instance
  }

  private setupStorageListener() {
    if (typeof window === "undefined") return

    window.addEventListener("storage", (event) => {
      if (event.key && event.newValue) {
        const callbacks = this.listeners.get(event.key)
        if (callbacks) {
          try {
            const data = JSON.parse(event.newValue)
            callbacks.forEach((callback) => callback(data))
          } catch (e) {
            console.error("Failed to parse synced data:", e)
          }
        }
      }
    })
  }

  subscribe(key: string, callback: (data: any) => void) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set())
    }
    this.listeners.get(key)?.add(callback)

    return () => {
      this.listeners.get(key)?.delete(callback)
    }
  }

  setData(key: string, data: any) {
    try {
      localStorage.setItem(key, JSON.stringify(data))
      // Trigger local listeners
      const callbacks = this.listeners.get(key)
      if (callbacks) {
        callbacks.forEach((callback) => callback(data))
      }
    } catch (e) {
      console.error("Failed to sync data:", e)
    }
  }

  getData(key: string) {
    try {
      const data = localStorage.getItem(key)
      return data ? JSON.parse(data) : null
    } catch (e) {
      console.error("Failed to get synced data:", e)
      return null
    }
  }
}

export const dataSync = DataSync.getInstance()
