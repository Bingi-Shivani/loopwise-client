import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import Chat from '../components/Chat'

const statusColors = {
  pending: { bg: '#fff3e0', text: '#e65100' },
  approved: { bg: '#e8f5e9', text: '#2e7d32' },
  borrowed: { bg: '#e3f2fd', text: '#1565c0' },
  return_pending: { bg: '#fff3e0', text: '#e65100' },
  returned: { bg: '#e8f5e9', text: '#2e7d32' },
  overdue: { bg: '#ffebee', text: '#c62828' },
  escalated: { bg: '#b71c1c', text: '#ffffff' },
  completed: { bg: '#f3e5f5', text: '#6a1b9a' },
  sold: { bg: '#e8f5e9', text: '#2e7d32' },
  donated: { bg: '#f3e5f5', text: '#6a1b9a' },
  rejected: { bg: '#ffebee', text: '#c62828' },
  cancelled: { bg: '#ffebee', text: '#c62828' },
}

const STATUS_LABEL = {
  return_pending: 'Return Pending',
  escalated: '🚨 Escalated',
}

function MyTransactions() {
  const { getToken, mongoUser } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [otpInputs, setOtpInputs] = useState({})
  const [actionLoading, setActionLoading] = useState({})
  const [openChats, setOpenChats] = useState({})

  useEffect(() => {
    fetchTransactions()
  }, [])

  const fetchTransactions = async () => {
    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/transactions/my`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      setTransactions(data.transactions || [])
    } catch (error) {
      console.log('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (transactionId, action, otp = null) => {
    setActionLoading(prev => ({ ...prev, [transactionId]: true }))
    try {
      const token = await getToken()
      const body = otp ? { otp } : {}
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/transactions/${transactionId}/${action}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (res.ok) {
        alert(`✅ ${data.message}`)
        fetchTransactions()
        setOtpInputs(prev => ({ ...prev, [transactionId]: '' }))
      } else {
        alert(`❌ ${data.message}`)
      }
    } catch (error) {
      alert('❌ Something went wrong!')
    }
    setActionLoading(prev => ({ ...prev, [transactionId]: false }))
  }

  const getStatusLabel = (t) => {
    if (t.status === 'rejected') {
      return t.itemOwnerId === mongoUser?.firebaseUid ? 'Rejected' : 'Cancelled'
    }
    return STATUS_LABEL[t.status] || t.status.replace('_', ' ')
  }

  const filtered = transactions.filter(t =>
    filter === 'all' || t.status === filter
  )

  const tabs = [
    'all', 'pending', 'borrowed',
    'return_pending', 'returned', 'overdue', 'escalated'
  ]

  return (
    <div style={{ backgroundColor: '#f0f4f8' }} className="min-h-screen px-6 py-8">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-3xl font-bold mb-2" style={{ color: '#0a1628' }}>
          My Transactions
        </h1>
        <p className="text-gray-500 mb-6">Track all your buying, borrowing and donating activity</p>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className="px-4 py-2 rounded-lg font-semibold capitalize transition text-sm"
              style={{
                backgroundColor: filter === tab ? '#0a1628' : 'white',
                color: filter === tab ? 'white' : '#0a1628',
                border: '1px solid #0a1628'
              }}
            >
              {STATUS_LABEL[tab] || tab.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16">
            <p className="text-4xl mb-4">⏳</p>
            <p className="text-gray-500">Loading transactions...</p>
          </div>
        )}

        {/* Transaction Cards */}
        {!loading && (
          <div className="flex flex-col gap-4">
            {filtered.map(t => (
              <div
                key={t._id}
                className="bg-white rounded-xl shadow-md p-6"
                style={{
                  borderLeft: t.status === 'escalated' ? '4px solid #b71c1c' :
                              t.status === 'overdue' ? '4px solid #c62828' : 'none'
                }}
              >

                {/* Top Section */}
                <div className="flex items-start justify-between gap-4">

                  {/* Left Side */}
                  <div className="flex items-center gap-4">
                    {t.itemId?.images?.length > 0 ? (
                      <img
                        src={t.itemId.images[0]}
                        alt={t.itemId?.title}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="text-4xl">📦</div>
                    )}
                    <div>
                      <h3 className="text-lg font-bold" style={{ color: '#0a1628' }}>
                        {t.itemId?.title || 'Item'}
                      </h3>
                      <p className="text-gray-500 text-sm capitalize">
                        {t.transactionType} • You are the {t.itemOwnerId === mongoUser?.firebaseUid ? 'owner' : 'requester'}
                      </p>

                      {/* Due date — borrowed */}
                      {t.borrowDueDate && t.status === 'borrowed' && (
                        <p className="text-sm font-semibold mt-1" style={{ color: '#1565c0' }}>
                          📅 Due: {new Date(t.borrowDueDate).toLocaleDateString()}
                        </p>
                      )}

                      {/* Due date — overdue */}
                      {t.borrowDueDate && t.status === 'overdue' && (
                        <p className="text-sm font-semibold mt-1" style={{ color: '#c62828' }}>
                          ⚠️ Was due: {new Date(t.borrowDueDate).toLocaleDateString()}
                        </p>
                      )}

                      {/* Due date — escalated */}
                      {t.borrowDueDate && t.status === 'escalated' && (
                        <p className="text-sm font-semibold mt-1" style={{ color: '#b71c1c' }}>
                          🚨 Was due: {new Date(t.borrowDueDate).toLocaleDateString()} — Admin notified!
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Side — Status + Action Buttons */}
                  <div className="flex flex-col gap-2 items-end min-w-fit">

                    {/* Status Badge */}
                    <span
                      className="px-3 py-1 rounded-full text-sm font-bold capitalize"
                      style={{
                        backgroundColor: statusColors[t.status]?.bg || '#f5f5f5',
                        color: statusColors[t.status]?.text || '#333'
                      }}
                    >
                      {getStatusLabel(t)}
                    </span>

                    {/* Owner: Approve + Reject when pending */}
                    {t.status === 'pending' && t.itemOwnerId === mongoUser?.firebaseUid && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(t._id, 'approve')}
                          disabled={actionLoading[t._id]}
                          className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                          style={{ backgroundColor: '#2e7d32' }}
                        >
                          {actionLoading[t._id] ? '⏳' : '✅ Approve'}
                        </button>
                        <button
                          onClick={() => handleAction(t._id, 'cancel')}
                          disabled={actionLoading[t._id]}
                          className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                          style={{ backgroundColor: '#c62828' }}
                        >
                          ❌ Reject
                        </button>
                      </div>
                    )}

                    {/* Requester: Cancel when pending */}
                    {t.status === 'pending' && t.requesterId === mongoUser?.firebaseUid && (
                      <button
                        onClick={() => handleAction(t._id, 'cancel')}
                        disabled={actionLoading[t._id]}
                        className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                        style={{ backgroundColor: '#c62828' }}
                      >
                        {actionLoading[t._id] ? '⏳' : '❌ Cancel Request'}
                      </button>
                    )}

                    {/* Owner: Generate OTP + Cancel when approved */}
                    {t.status === 'approved' && t.itemOwnerId === mongoUser?.firebaseUid && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(t._id, 'generate-pickup-otp')}
                          disabled={actionLoading[t._id]}
                          className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                          style={{ backgroundColor: '#7b1fa2' }}
                        >
                          {actionLoading[t._id] ? '⏳' : '🔑 Generate OTP'}
                        </button>
                        <button
                          onClick={() => handleAction(t._id, 'cancel')}
                          disabled={actionLoading[t._id]}
                          className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                          style={{ backgroundColor: '#c62828' }}
                        >
                          ❌ Cancel
                        </button>
                      </div>
                    )}

                    {/* Borrower: Enter OTP to confirm pickup */}
                    {t.status === 'approved' && t.requesterId === mongoUser?.firebaseUid && (
                      <div className="flex flex-col gap-2 items-end">
                        <p className="text-xs text-gray-500">Enter OTP from lender:</p>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="6-digit OTP"
                          value={otpInputs[t._id] || ''}
                          onChange={e => setOtpInputs(prev => ({ ...prev, [t._id]: e.target.value }))}
                          className="border border-gray-300 rounded-lg px-3 py-2 text-center font-bold text-lg w-36 focus:outline-none focus:border-blue-400"
                        />
                        <button
                          onClick={() => handleAction(t._id, 'confirm-pickup', otpInputs[t._id])}
                          disabled={actionLoading[t._id] || !otpInputs[t._id]}
                          className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                          style={{ backgroundColor: '#1565c0' }}
                        >
                          {actionLoading[t._id] ? '⏳' : '📦 Confirm Pickup'}
                        </button>
                      </div>
                    )}

                    {/* Borrower: Generate Return OTP */}
                    {t.status === 'borrowed' && t.requesterId === mongoUser?.firebaseUid && (
                      <button
                        onClick={() => handleAction(t._id, 'generate-return-otp')}
                        disabled={actionLoading[t._id]}
                        className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                        style={{ backgroundColor: '#7b1fa2' }}
                      >
                        {actionLoading[t._id] ? '⏳' : '🔑 Generate Return OTP'}
                      </button>
                    )}

                    {/* Lender: Confirm Return with OTP */}
                    {t.status === 'return_pending' && t.itemOwnerId === mongoUser?.firebaseUid && (
                      <div className="flex flex-col gap-2 items-end">
                        <p className="text-xs text-gray-500">Enter OTP from borrower:</p>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="6-digit OTP"
                          value={otpInputs[t._id] || ''}
                          onChange={e => setOtpInputs(prev => ({ ...prev, [t._id]: e.target.value }))}
                          className="border border-gray-300 rounded-lg px-3 py-2 text-center font-bold text-lg w-36 focus:outline-none focus:border-blue-400"
                        />
                        <button
                          onClick={() => handleAction(t._id, 'confirm-return', otpInputs[t._id])}
                          disabled={actionLoading[t._id] || !otpInputs[t._id]}
                          className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                          style={{ backgroundColor: '#2e7d32' }}
                        >
                          {actionLoading[t._id] ? '⏳' : '✅ Confirm Return'}
                        </button>
                      </div>
                    )}

                    {/* Escalated — show return OTP button for borrower still */}
                    {t.status === 'escalated' && t.requesterId === mongoUser?.firebaseUid && (
                      <button
                        onClick={() => handleAction(t._id, 'generate-return-otp')}
                        disabled={actionLoading[t._id]}
                        className="text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                        style={{ backgroundColor: '#b71c1c' }}
                      >
                        {actionLoading[t._id] ? '⏳' : '🔑 Return Item Now'}
                      </button>
                    )}

                  </div>
                </div>

                {/* Chat Section */}
                {['approved', 'borrowed', 'return_pending', 'overdue', 'escalated'].includes(t.status) && (
                  <div className="mt-4 border-t pt-4">
                    <button
                      onClick={() => setOpenChats(prev => ({ ...prev, [t._id]: !prev[t._id] }))}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition"
                      style={{
                        backgroundColor: openChats[t._id] ? '#0a1628' : '#e3f2fd',
                        color: openChats[t._id] ? 'white' : '#1565c0'
                      }}
                    >
                      💬 {openChats[t._id] ? 'Close Chat' : 'Open Chat'}
                    </button>

                    {openChats[t._id] && (
                      <div className="mt-3">
                        <Chat
                          transactionId={t._id}
                          otherPersonName={
                            t.itemOwnerId === mongoUser?.firebaseUid
                              ? 'Borrower'
                              : 'Lender'
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

              </div>
            ))}

            {filtered.length === 0 && !loading && (
              <div className="text-center py-16 text-gray-400">
                <p className="text-5xl mb-4">📭</p>
                <p className="text-xl">No transactions found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyTransactions
