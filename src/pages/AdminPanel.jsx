import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

function AdminPanel() {
  const { getToken } = useAuth()
  const [activeTab, setActiveTab] = useState('flagged')
  const [users, setUsers] = useState([])
  const [items, setItems] = useState([])
  const [community, setCommunity] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const token = await getToken()

      const usersRes = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const usersData = await usersRes.json()
      setUsers(usersData.users || [])

      const communityRes = await fetch(`${import.meta.env.VITE_API_URL}/api/carbon/community`)
      const communityData = await communityRes.json()
      setCommunity(communityData.community)

      // Fetch ALL items including under_review — use admin token
      const itemsRes = await fetch(`${import.meta.env.VITE_API_URL}/api/items/admin/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const itemsData = await itemsRes.json()
      setItems(itemsData.items || [])

    } catch (error) {
      console.log('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUserPrivilege = async (userId, action) => {
    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/users/${userId}/privilege`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action })
      })
      const data = await res.json()
      if (res.ok) {
        alert(`✅ ${data.message}`)
        fetchData()
      } else {
        alert(`❌ ${data.message}`)
      }
    } catch (error) {
      alert('❌ Something went wrong!')
    }
  }

  const handleItemAction = async (itemId, action) => {
    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/items/${itemId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: action === 'approve' ? 'available' : 'rejected' })
      })
      const data = await res.json()
      if (res.ok) {
        alert(`✅ ${data.message}`)
        fetchData()
      } else {
        alert(`❌ ${data.message}`)
      }
    } catch (error) {
      alert('❌ Something went wrong!')
    }
  }

  // ✅ FIXED: filter by isFlagged, not just status
  const flaggedItems = items.filter(i => i.isFlagged === true)
  const activeListings = items.filter(i => i.status === 'available').length

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-4xl">⏳</p>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#f0f4f8' }} className="min-h-screen px-6 py-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold" style={{ color: '#0a1628' }}>Admin Panel</h1>
          <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full">
            ADMIN ONLY
          </span>
        </div>
        <p className="text-gray-500 mb-8">Manage flagged listings, users and community</p>

        {/* Community Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: users.length, icon: '👥' },
            { label: 'Active Listings', value: activeListings, icon: '📦' },
            { label: 'Flagged Items', value: flaggedItems.length, icon: '🚩' },
            { label: 'CO₂ Saved', value: `${community?.totalCarbonSaved || 0} kg`, icon: '🌍' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-xl shadow-md p-4 text-center">
              <p className="text-3xl mb-1">{stat.icon}</p>
              <p className="text-2xl font-bold" style={{ color: '#0a1628' }}>{stat.value}</p>
              <p className="text-gray-500 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'flagged', label: '🚩 Flagged Listings' },
            { key: 'users', label: '👥 All Users' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="px-4 py-2 rounded-lg font-semibold transition"
              style={{
                backgroundColor: activeTab === tab.key ? '#0a1628' : 'white',
                color: activeTab === tab.key ? 'white' : '#0a1628',
                border: '1px solid #0a1628'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Flagged Listings */}
        {activeTab === 'flagged' && (
          <div className="flex flex-col gap-4">
            {flaggedItems.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-5xl mb-4">✅</p>
                <p className="text-xl">No flagged listings!</p>
              </div>
            ) : (
              flaggedItems.map(item => (
                <div key={item._id} className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {item.images?.length > 0 ? (
                        <img src={item.images[0]} alt={item.title} className="w-16 h-16 rounded-lg object-cover" />
                      ) : (
                        <div className="text-4xl">📦</div>
                      )}
                      <div>
                        <h3 className="text-lg font-bold" style={{ color: '#0a1628' }}>{item.title}</h3>
                        <p className="text-gray-500 text-sm">By: {item.ownerName}</p>
                        <p className="text-red-500 text-sm font-semibold">⚠️ Under Review</p>
                        {/* ✅ NEW: show AI flag reason */}
                        {item.flagReason && (
                          <p className="text-orange-500 text-xs mt-1">
                            🤖 AI Reason: {item.flagReason}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleItemAction(item._id, 'approve')}
                        className="px-4 py-2 rounded-lg text-sm font-bold text-white"
                        style={{ backgroundColor: '#2e7d32' }}
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleItemAction(item._id, 'reject')}
                        className="px-4 py-2 rounded-lg text-sm font-bold text-white"
                        style={{ backgroundColor: '#c62828' }}
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* All Users */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <table className="w-full">
              <thead style={{ backgroundColor: '#0a1628' }}>
                <tr>
                  {['Name', 'Email', 'Transactions', 'Carbon Points', 'Privilege', 'Action'].map(h => (
                    <th key={h} className="text-left text-white px-4 py-3 text-sm">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => (
                  <tr key={user._id} style={{ backgroundColor: i % 2 === 0 ? '#f9f9f9' : 'white' }}>
                    <td className="px-4 py-3 font-semibold" style={{ color: '#0a1628' }}>{user.name}</td>
                    <td className="px-4 py-3 text-gray-500 text-sm">{user.email}</td>
                    <td className="px-4 py-3 text-center">{user.totalTransactions}</td>
                    <td className="px-4 py-3 text-center" style={{ color: '#4a9eff' }}>{user.carbonPoints}</td>
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-1 rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: user.borrowPrivilege === 'active' ? '#e8f5e9' : '#ffebee',
                          color: user.borrowPrivilege === 'active' ? '#2e7d32' : '#c62828'
                        }}
                      >
                        {user.borrowPrivilege}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleUserPrivilege(user._id, user.borrowPrivilege === 'active' ? 'restrict' : 'unrestrict')}
                        className="text-xs font-bold px-3 py-1 rounded-lg text-white"
                        style={{ backgroundColor: user.borrowPrivilege === 'active' ? '#c62828' : '#2e7d32' }}
                      >
                        {user.borrowPrivilege === 'active' ? 'Restrict' : 'Unrestrict'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  )
}

export default AdminPanel