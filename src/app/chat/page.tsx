"use client"
import { useState, useEffect, useRef } from "react"
import { useChat } from "@ai-sdk/react"

export default function ChatPage() {
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const { messages, sendMessage, status } = useChat()

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = () => {
    if (!input.trim()) return

    sendMessage({ text: input })
      .then(() => setInput(""))
      .catch((error) => console.error("Error sending message:", error))
  }

  return (
    <div className='flex h-screen bg-background'>
      <div className='flex-1 flex flex-col'>
        {/* Header */}
        <div className='border-b border-border p-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center'>
                <svg className='w-6 h-6 text-white' viewBox='0 0 24 24' fill='none'>
                  <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'/>
                </svg>
              </div>
              <h2 className='text-xl font-bold'>AI Chat</h2>
            </div>
            <a
              href='/auth/logout'
              className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-secondary h-10 px-4 hover:bg-secondary/80'
            >
              Logout
            </a>
          </div>
        </div>

        {/* Messages Area */}
        <div ref={scrollRef} className='flex-1 overflow-y-auto p-4'>
          <div className='max-w-3xl mx-auto space-y-6'>
            {messages.length === 0 ? (
              <div className='text-center text-muted-foreground py-8'>
                Start a conversation...
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  <div
                    className={
                      message.role === "user"
                        ? "bg-primary px-6 py-3 rounded-2xl max-w-[80%] text-white"
                        : "bg-secondary px-6 py-3 rounded-2xl max-w-[80%]"
                    }
                  >
                    {message.parts.map((part) => part.type === "text" ? part.text : "").join("")}
                  </div>
                </div>
              ))
            )}
            {(status === "submitted" || status === "streaming") && (
              <div className='flex justify-start'>
                <div className='bg-secondary px-6 py-3 rounded-2xl'>
                  <div className='flex gap-1'>
                    <div className='w-2 h-2 bg-gray-500 rounded-full animate-bounce' style={{ animationDelay: '0ms' }} />
                    <div className='w-2 h-2 bg-gray-500 rounded-full animate-bounce' style={{ animationDelay: '150ms' }} />
                    <div className='w-2 h-2 bg-gray-500 rounded-full animate-bounce' style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className='border-t border-border p-4'>
          <div className='max-w-3xl mx-auto'>
            <div className='relative'>
              <input
                type='text'
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && input.trim()) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                placeholder='Type your message...'
                className='w-full pr-12 py-3 px-4 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary'
              />
              <button
                type='button'
                onClick={handleSend}
                disabled={!input.trim()}
                aria-label='Send message'
                className='absolute right-2 top-2 p-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed'
              >
                <svg className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 19l9 2-9-18-9 18 9-2zm0 0v-8' />
                </svg>
              </button>
            </div>
            <div className='text-xs text-muted-foreground mt-2 text-center'>
              AI can make mistakes. Consider checking important information.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}