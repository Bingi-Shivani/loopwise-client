import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const typeColors = {
  sell: { bg: '#e8f5e9', text: '#2e7d32', label: 'Buy/Sell' },
  borrow: { bg: '#e3f2fd', text: '#1565c0', label: 'Borrow' },
  donate: { bg: '#fff3e0', text: '#e65100', label: 'Donate' },
}

function Listings() {
  const { user, getToken } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const [showRequestModal, setShowRequestModal] = useState(false)
  const [requestForm, setRequestForm] = useState({ title: '', category: '', description: '' })
  const [requestLoading, setRequestLoading] = useState(false)
  const [requestSuccess, setRequestSuccess] = useState(false)
  const [requestError, setRequestError] = useState('')

  useEffect(() => {
    fetchItems()
  }, [filter, search])

  const fetchItems = async () => {
    try {
      setLoading(true)
      let url = `${import.meta.env.VITE_API_URL}/api/items?`
      if (filter !== 'all') url += `type=${filter}&`
      if (search) url += `search=${search}&`
      const res = await fetch(url)
      const data = await res.json()
      setItems(data.items || [])
    } catch (error) {
      console.log('Error fetching items:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRequestSubmit = async () => {
    if (!requestForm.title || !requestForm.category || !requestForm.description) {
      setRequestError('Please fill in all fields!')
      return
    }
    setRequestLoading(true)
    setRequestError('')
    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestForm)
      })
      const data = await res.json()
      if (res.ok) {
        setRequestSuccess(true)
        setRequestForm({ title: '', category: '', description: '' })
      } else {
        setRequestError(data.message || 'Something went wrong!')
      }
    } catch (err) {
      setRequestError('Failed to submit request!')
    }
    setRequestLoading(false)
  }

  const closeModal = () => {
    setShowRequestModal(false)
    setRequestSuccess(false)
    setRequestError('')
    setRequestForm({ title: '', category: '', description: '' })
  }

  const openRequestWithSearch = () => {
    setRequestForm(p => ({ ...p, title: search }))
    setShowRequestModal(true)
  }

  return (
    <div style={{ backgroundColor: '#f0f4f8' }} className="min-h-screen px-6 py-8">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-bold mb-2" style={{ color: '#0a1628' }}>Browse Listings</h1>
        <p className="text-gray-500 mb-6">Find items available in your campus community</p>

        {/* Search + Filter */}
        <div className="flex gap-4 mb-8">
          <input
            type="text"
            placeholder="Search items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-400"
          />
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-400"
          >
            <option value="all">All Types</option>
            <option value="sell">Buy/Sell</option>
            <option value="borrow">Borrow</option>
            <option value="donate">Donate</option>
          </select>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16">
            <p className="text-4xl mb-4">⏳</p>
            <p className="text-gray-500">Loading listings...</p>
          </div>
        )}

        {/* Items Grid — only when results found */}
        {!loading && items.length > 0 && (
          <div className="grid grid-cols-3 gap-6">
            {items.map(item => (
              <Link to={`/item/${item._id}`} key={item._id}>
                <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition cursor-pointer">
                  {item.images && item.images.length > 0 ? (
                    <img src={item.images[0]} alt={item.title} className="w-full h-40 object-cover rounded-lg mb-4" />
                  ) : (
                    <div className="text-6xl text-center mb-4">📦</div>
                  )}
                  <span className="text-xs font-bold px-2 py-1 rounded-full"
                    style={{ backgroundColor: typeColors[item.transactionType]?.bg, color: typeColors[item.transactionType]?.text }}>
                    {typeColors[item.transactionType]?.label}
                  </span>
                  <h3 className="text-lg font-bold mt-2 mb-1" style={{ color: '#0a1628' }}>{item.title}</h3>
                  <p className="text-gray-500 text-sm capitalize">{item.category} • {item.condition}</p>
                  <p className="mt-2 font-bold" style={{ color: '#4a9eff' }}>
                    {item.transactionType === 'sell' ? `₹${item.price}`
                      : item.transactionType === 'borrow'
                        ? item.borrowPrice > 0 ? `₹${item.borrowPrice}/day` : 'Free to Borrow'
                        : 'Free'}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">Listed by {item.ownerName}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Empty state — only shown when no results */}
        {!loading && items.length === 0 && (
          <div className="text-center py-16">
            <p className="text-5xl mb-4">{search ? '🔍' : '📭'}</p>
            <p className="text-xl font-bold" style={{ color: '#0a1628' }}>
              {search ? `No results for "${search}"` : 'No listings found'}
            </p>
            <p className="text-sm mt-2 mb-8 text-gray-400">
              {search ? 'This item is not available yet on LoopWise.' : 'Be the first to list an item!'}
            </p>

            {/* Request banner — ONLY when searched and no results */}
            {search && (
              <div className="max-w-md mx-auto rounded-2xl p-6"
                style={{ background: 'linear-gradient(135deg, #0a1628, #1a3a6b)' }}>
                <p className="text-3xl mb-2">🔔</p>
                <p className="text-white font-bold text-lg">Want to be notified?</p>
                <p className="text-blue-200 text-sm mt-1 mb-4">
                  Raise a request — our AI will notify you the moment{' '}
                  <span className="text-yellow-300 font-bold">"{search}"</span> is listed!
                </p>
                {user ? (
                  <button
                    onClick={openRequestWithSearch}
                    className="px-6 py-3 rounded-xl font-bold text-sm hover:opacity-90 transition"
                    style={{ backgroundColor: '#f5c518', color: '#0a1628' }}>
                    🚀 Notify Me When Available
                  </button>
                ) : (
                  <Link to="/login">
                    <button className="px-6 py-3 rounded-xl font-bold text-sm"
                      style={{ backgroundColor: '#f5c518', color: '#0a1628' }}>
                      Login to Request
                    </button>
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

      </div>

      {/* REQUEST MODAL */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative">

            <button onClick={closeModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold">×</button>

            {requestSuccess ? (
              <div className="text-center py-6">
                <p className="text-6xl mb-4">🎉</p>
                <h2 className="text-2xl font-bold mb-2" style={{ color: '#0a1628' }}>Request Submitted!</h2>
                <p className="text-gray-500 mb-2">We'll email you the moment your item is available.</p>
                <p className="text-sm font-semibold" style={{ color: '#4a9eff' }}>
                  Our AI is already scanning for matches! 🤖
                </p>
                <button onClick={closeModal}
                  className="mt-6 px-8 py-3 rounded-xl font-bold text-white hover:opacity-90 transition"
                  style={{ backgroundColor: '#0a1628' }}>
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-3xl">🔔</span>
                  <div>
                    <h2 className="text-xl font-bold" style={{ color: '#0a1628' }}>Request an Item</h2>
                    <p className="text-gray-400 text-sm">We'll notify you instantly when it's available</p>
                  </div>
                </div>

                {requestError && (
                  <div className="p-3 rounded-lg mb-4 text-sm" style={{ backgroundColor: '#ffebee', color: '#c62828' }}>
                    ⚠️ {requestError}
                  </div>
                )}

                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block font-bold text-sm mb-1" style={{ color: '#0a1628' }}>What do you need?</label>
                    <input type="text"
                      placeholder="e.g. Scientific Calculator, Harry Potter Book..."
                      value={requestForm.title}
                      onChange={e => setRequestForm(p => ({ ...p, title: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-sm mb-1" style={{ color: '#0a1628' }}>Category</label>
                    <select value={requestForm.category}
                      onChange={e => setRequestForm(p => ({ ...p, category: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400">
                      <option value="">Select category</option>
                      <option value="electronics">Electronics</option>
                      <option value="books">Books</option>
                      <option value="clothing">Clothing</option>
                      <option value="tools">Tools</option>
                      <option value="furniture">Furniture</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-sm mb-1" style={{ color: '#0a1628' }}>Description</label>
                    <textarea
                      placeholder="Give more details about what you're looking for..."
                      value={requestForm.description}
                      onChange={e => setRequestForm(p => ({ ...p, description: e.target.value }))}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
                    />
                  </div>

                  <button onClick={handleRequestSubmit} disabled={requestLoading}
                    className="w-full py-4 rounded-xl font-bold text-white text-lg hover:opacity-90 transition"
                    style={{ backgroundColor: requestLoading ? '#94a3b8' : '#0a1628' }}>
                    {requestLoading ? '⏳ Submitting...' : '🚀 Submit Request'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Listings