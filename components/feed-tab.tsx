"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"

interface Comment {
  id: string
  author: string
  content: string
  timestamp: number
}

interface Post {
  id: string
  author: string
  content: string
  timestamp: number
  reactions: Record<string, number>
  comments: Comment[]
}

interface FeedTabProps {
  user: { nickname: string }
}

export default function FeedTab({ user }: FeedTabProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [newPost, setNewPost] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [expandedPost, setExpandedPost] = useState<string | null>(null)
  const [commentText, setCommentText] = useState<Record<string, string>>({})
  const [sortBy, setSortBy] = useState<"recent" | "popular">("recent")

  // Load posts from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("haven_posts")
    if (saved) {
      setPosts(JSON.parse(saved))
    }
  }, [])

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPost.trim()) return

    const post: Post = {
      id: Date.now().toString(),
      author: user.nickname,
      content: newPost.trim(),
      timestamp: Date.now(),
      reactions: {},
      comments: [],
    }

    const updated = [post, ...posts]
    setPosts(updated)
    localStorage.setItem("haven_posts", JSON.stringify(updated))
    setNewPost("")
  }

  const handleReaction = (postId: string, emoji: string) => {
    const updated = posts.map((post) => {
      if (post.id === postId) {
        const reactions = { ...post.reactions }
        reactions[emoji] = (reactions[emoji] || 0) + 1
        return { ...post, reactions }
      }
      return post
    })
    setPosts(updated)
    localStorage.setItem("haven_posts", JSON.stringify(updated))
  }

  const handleAddComment = (postId: string) => {
    const text = commentText[postId]?.trim()
    if (!text) return

    const updated = posts.map((post) => {
      if (post.id === postId) {
        const comment: Comment = {
          id: Date.now().toString(),
          author: user.nickname,
          content: text,
          timestamp: Date.now(),
        }
        return { ...post, comments: [...post.comments, comment] }
      }
      return post
    })
    setPosts(updated)
    localStorage.setItem("haven_posts", JSON.stringify(updated))
    setCommentText({ ...commentText, [postId]: "" })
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

  const sortedPosts = [...posts].sort((a, b) => {
    if (sortBy === "popular") {
      const aReactions = Object.values(a.reactions).reduce((sum, count) => sum + count, 0)
      const bReactions = Object.values(b.reactions).reduce((sum, count) => sum + count, 0)
      return bReactions - aReactions
    }
    return b.timestamp - a.timestamp
  })

  return (
    <div className="space-y-6">
      {/* Post Creation */}
      <Card className="p-6 bg-card border-border">
        <form onSubmit={handlePostSubmit} className="space-y-4">
          <div>
            <label htmlFor="post" className="block text-sm font-medium text-foreground mb-2">
              What are you working on?
            </label>
            <Textarea
              id="post"
              placeholder="Share your progress, ask for help, celebrate wins, or just check in..."
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              maxLength={280}
              className="bg-input border-border text-foreground placeholder:text-muted-foreground min-h-20 resize-none"
            />
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-muted-foreground">{newPost.length}/280 characters</p>
              <Button
                type="submit"
                disabled={!newPost.trim()}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Share Update
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Sort Options */}
      <div className="flex gap-2">
        <Button
          variant={sortBy === "recent" ? "default" : "outline"}
          size="sm"
          onClick={() => setSortBy("recent")}
          className={sortBy === "recent" ? "bg-primary text-primary-foreground" : "border-border"}
        >
          Recent
        </Button>
        <Button
          variant={sortBy === "popular" ? "default" : "outline"}
          size="sm"
          onClick={() => setSortBy("popular")}
          className={sortBy === "popular" ? "bg-primary text-primary-foreground" : "border-border"}
        >
          Popular
        </Button>
      </div>

      {/* Feed */}
      <div className="space-y-4">
        {sortedPosts.length === 0 ? (
          <Card className="p-8 text-center bg-card/50 border-border/50">
            <p className="text-muted-foreground">No posts yet. Be the first to share!</p>
          </Card>
        ) : (
          sortedPosts.map((post) => (
            <Card key={post.id} className="p-4 bg-card border-border hover:border-primary/30 transition-colors">
              {/* Post Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                      {post.author.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">{post.author}</p>
                      <p className="text-xs text-muted-foreground">{formatTime(post.timestamp)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Post Content */}
              <p className="text-foreground mb-4 text-sm leading-relaxed">{post.content}</p>

              {/* Reactions */}
              <div className="flex gap-2 flex-wrap mb-4">
                {["👍", "❤️", "🔥", "💪"].map((emoji) => (
                  <Button
                    key={emoji}
                    variant="outline"
                    size="sm"
                    onClick={() => handleReaction(post.id, emoji)}
                    className="border-border hover:bg-secondary/20 text-foreground text-xs"
                  >
                    {emoji} {post.reactions[emoji] || 0}
                  </Button>
                ))}
              </div>

              {/* Comments Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                className="text-xs text-muted-foreground hover:text-foreground mb-3"
              >
                {post.comments.length} {post.comments.length === 1 ? "comment" : "comments"}
              </Button>

              {/* Comments Section */}
              {expandedPost === post.id && (
                <div className="border-t border-border pt-4 space-y-3">
                  {/* Existing Comments */}
                  {post.comments.length > 0 && (
                    <div className="space-y-2 mb-4">
                      {post.comments.map((comment) => (
                        <div key={comment.id} className="bg-muted/30 rounded p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-6 h-6 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-semibold text-secondary">
                              {comment.author.charAt(0).toUpperCase()}
                            </div>
                            <p className="text-xs font-medium text-foreground">{comment.author}</p>
                            <p className="text-xs text-muted-foreground">{formatTime(comment.timestamp)}</p>
                          </div>
                          <p className="text-xs text-foreground ml-8">{comment.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Comment */}
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a comment..."
                      value={commentText[post.id] || ""}
                      onChange={(e) => setCommentText({ ...commentText, [post.id]: e.target.value })}
                      maxLength={100}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground text-xs h-8"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleAddComment(post.id)}
                      disabled={!commentText[post.id]?.trim()}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
                    >
                      Reply
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
