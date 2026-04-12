import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'

const socket = io(import.meta.env.VITE_API_URL)

function Chat({ transactionId, otherPersonName }) {
  const { getToken, mongoUser } = useAuth()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    // Join the transaction room
    socket.emit('join_room', transactionId)

    // Fetch existing messages
    fetchMessages()

    // Listen for new messages
    socket.on('receive_message', (data) => {
      setMessages(prev => [...prev, data])
    })

    return () => {
      socket.off('receive_message')
    }
  }, [transactionId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchMessages = async () => {
    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/chat/${transactionId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      setMessages(data.messages || [])
    } catch (error) {
      console.log('Error fetching messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim()) return

    try {
      const token = await getToken()

      // Save to database
      await fetch(`${import.meta.env.VITE_API_URL}/api/chat/${transactionId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: newMessage })
      })

      // Emit to socket
      const messageData = {
        transactionId,
        senderId: mongoUser?.firebaseUid,
        senderName: mongoUser?.name,
        message: newMessage,
        createdAt: new Date()
      }

      socket.emit('send_message', messageData)
      setNewMessage('')

    } catch (error) {
      console.log('Error sending message:', error)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden">

      {/* Chat Header */}
      <div
        className="px-4 py-3 flex items-center gap-3"
        style={{ backgroundColor: '#0a1628' }}
      >
        <span className="text-xl">💬</span>
        <div>
          <p className="text-white font-bold text-sm">Chat with {otherPersonName}</p>
          <p className="text-blue-300 text-xs">Plan your meetup here</p>
        </div>
      </div>

      {/* Messages */}
      <div
        className="p-4 overflow-y-auto flex flex-col gap-3"
        style={{ height: '300px' }}
      >
        {loading && (
          <p className="text-center text-gray-400">Loading messages...</p>
        )}

        {!loading && messages.length === 0 && (
          <div className="text-center text-gray-400 mt-8">
            <p className="text-3xl mb-2">👋</p>
            <p className="text-sm">No messages yet</p>
            <p className="text-xs mt-1">Say hi and plan your meetup!</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.senderId === mongoUser?.firebaseUid ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className="max-w-xs px-4 py-2 rounded-2xl"
              style={{
                backgroundColor: msg.senderId === mongoUser?.firebaseUid ? '#0a1628' : '#f0f4f8',
                color: msg.senderId === mongoUser?.firebaseUid ? 'white' : '#0a1628'
              }}
            >
              {msg.senderId !== mongoUser?.firebaseUid && (
                <p className="text-xs font-bold mb-1" style={{ color: '#4a9eff' }}>
                  {msg.senderName}
                </p>
              )}
              <p className="text-sm">{msg.message}</p>
              <p
                className="text-xs mt-1 text-right"
                style={{ opacity: 0.6 }}
              >
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        className="px-4 py-3 flex gap-2 border-t"
        style={{ borderColor: '#e2e8f0' }}
      >
        <input
          type="text"
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-400"
        />
        <button
          onClick={sendMessage}
          disabled={!newMessage.trim()}
          className="text-white px-4 py-2 rounded-xl font-semibold text-sm hover:opacity-90 transition"
          style={{ backgroundColor: newMessage.trim() ? '#0a1628' : '#94a3b8' }}
        >
          Send
        </button>
      </div>

    </div>
  )
}

export default Chat