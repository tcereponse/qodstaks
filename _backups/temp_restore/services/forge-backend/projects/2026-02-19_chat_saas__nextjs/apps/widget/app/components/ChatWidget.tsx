'use client'

import { useState } from 'react'
import { useWidget } from '@chat-saas/ui'

export default function ChatWidget() {
  const { sendMessage, messages, isConnected } = useWidget()
  const [input, setInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) {
      sendMessage(input)
      setInput('')
    }
  }

  return (
    <div className="border rounded-lg p-4 max-w-md">
      <div className="mb-4 h-64 overflow-y-auto">
        {messages.map((msg, idx) => (
          <div key={idx} className={`p-2 mb-2 rounded ${msg.role === 'user' ? 'bg-blue-100' : 'bg-gray-100'}`}>
            {msg.content}
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 border rounded px-3 py-2"
          placeholder="Type a message..."
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Send
        </button>
      </form>
      <div className="mt-2 text-sm text-gray-500">
        Status: {isConnected ? 'Connected' : 'Disconnected'}
      </div>
    </div>
  )
}