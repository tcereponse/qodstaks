'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

type Message = {
  id: string
  content: string
  role: 'user' | 'ai' | 'human_agent'
  timestamp: string
}

type WidgetContextType = {
  messages: Message[]
  sendMessage: (content: string) => void
  isConnected: boolean
}

const WidgetContext = createContext<WidgetContextType | undefined>(undefined)

export function WidgetProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', content: 'Hello! How can I help you today?', role: 'ai', timestamp: new Date().toISOString() },
  ])
  const [isConnected] = useState(true)

  const sendMessage = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      content,
      role: 'user',
      timestamp: new Date().toISOString(),
    }
    
    setMessages(prev => [...prev, userMessage])

    // Simulate API call
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `AI response to: ${content}`,
        role: 'ai',
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, aiMessage])
    }, 300)
  }

  return (
    <WidgetContext.Provider value={{ messages, sendMessage, isConnected }}>
      {children}
    </WidgetContext.Provider>
  )
}

export function useWidget() {
  const context = useContext(WidgetContext)
  if (!context) {
    throw new Error('useWidget must be used within WidgetProvider')
  }
  return context
}