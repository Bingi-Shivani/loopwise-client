import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const typeColors = {
  sell: { bg: '#e8f5e9', text: '#2e7d32', label: 'Buy/Sell' },
  borrow: { bg: '#e3f2fd', text: '#1565c0', label: 'Borrow' },
  donate: { bg: '#fff3e0', text: '#e65100', label: 'Donate' },
}

function ItemDetail() {
  const { id } = useParams()
  const { user, getToken, mongoUser } = useAuth()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showImage, setShowImage] = useState(false)
  const [requestLoading, setRequestLoading] = useState(false)

  useEffect(() => {
    fetchItem()
  }, [id])

  const fetchItem = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/items/${id}`)
      const data = await res.json()
      if (res.ok) {
        setItem(data.item)
      }
    } catch (error) {
      console.log('Error fetching item:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRequest = async () => {
  if (!user) {
    setShowModal(true)
    return
  }

  setRequestLoading(true)
  try {
    const token = await getToken()
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        itemId: item._id,
        borrowDays: item.transactionType === 'borrow' ? (item.maxBorrowDays || 7) : null
      })
    })

    const data = await res.json()

    if (res.ok) {
      alert('✅ Request sent successfully!')
      navigate('/my-transactions')
    } else {
      alert(`❌ ${data.message}`)
    }
  } catch (error) {
    alert('❌ Failed to send request. Try again!')
  }
  setRequestLoading(false)
}

const handleDelete = async () => {
  if (!window.confirm('Are you sure you want to delete this listing?')) return

  setRequestLoading(true)
  try {
    const token = await getToken()
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/items/${item._id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    const data = await res.json()
    if (res.ok) {
      alert('✅ Listing deleted!')
      navigate('/listings')
    } else {
      alert(`❌ ${data.message}`)
    }
  } catch (error) {
    alert('❌ Failed to delete. Try again!')
  }
  setRequestLoading(false)
}

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-4xl">⏳</p>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-6xl mb-4">😕</p>
          <h2 className="text-2xl font-bold text-gray-600">Item not found</h2>
          <Link to="/listings" className="text-blue-500 mt-4 block">Back to Listings</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#f0f4f8' }} className="min-h-screen px-6 py-8">

      {/* Login Required Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
            <p className="text-5xl mb-4">🔒</p>
            <h2 className="text-xl font-bold mb-2" style={{ color: '#0a1628' }}>
              Login Required
            </h2>
            <p className="text-gray-500 mb-6">
              You need to login to request this item.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 rounded-xl font-semibold border-2 hover:bg-gray-50 transition"
                style={{ borderColor: '#0a1628', color: '#0a1628' }}
              >
                Cancel
              </button>
              <button
                onClick={() => navigate('/login')}
                className="flex-1 py-3 rounded-xl font-semibold text-white hover:opacity-90 transition"
                style={{ backgroundColor: '#0a1628' }}
              >
                Login
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        <Link to="/listings" className="text-blue-500 hover:underline mb-6 block">
          ← Back to Listings
        </Link>

        <div className="bg-white rounded-2xl shadow-md p-8">

          {/* Image */}
          {item.images && item.images.length > 0 ? (
  <>
    <img
      src={item.images[0]}
      alt={item.title}
      className="w-full max-h-96 object-contain rounded-xl mb-6 bg-gray-50 cursor-zoom-in"
      onClick={() => setShowImage(true)}
    />
    {/* Lightbox */}
    {showImage && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ backgroundColor: 'rgba(0,0,0,0.9)' }}
        onClick={() => setShowImage(false)}
      >
        <img
          src={item.images[0]}
          alt={item.title}
          className="max-w-full max-h-full rounded-xl"
          style={{ maxWidth: '90vw', maxHeight: '90vh' }}
        />
        <button
          className="absolute top-4 right-4 text-white text-4xl font-bold"
          onClick={() => setShowImage(false)}
        >
          ✕
        </button>
      </div>
    )}
  </>
) : (
  <div className="text-8xl text-center mb-6">📦</div>
)}

          {/* Type Badge */}
          <span
            className="text-sm font-bold px-3 py-1 rounded-full"
            style={{
              backgroundColor: typeColors[item.transactionType]?.bg,
              color: typeColors[item.transactionType]?.text
            }}
          >
            {typeColors[item.transactionType]?.label}
          </span>

          {/* Title */}
          <h1 className="text-3xl font-bold mt-3 mb-2" style={{ color: '#0a1628' }}>
            {item.title}
          </h1>

          {/* Category + Condition */}
          <p className="text-gray-500 mb-4 capitalize">
            {item.category} • {item.condition} condition
          </p>

{/* Price */}
<p className="text-2xl font-bold mb-2" style={{ color: '#4a9eff' }}>
  {item.transactionType === 'sell'
    ? `₹${item.price}`
    : item.transactionType === 'borrow'
      ? item.borrowPrice > 0
        ? `₹${item.borrowPrice} per day`
        : 'Free to Borrow'
      : 'Free Donation'}
</p>

{/* Max Borrow Days + Fee */}
{item.transactionType === 'borrow' && (
  <div className="mb-6 p-3 rounded-xl" style={{ backgroundColor: '#f0f4f8' }}>
    <p className="text-sm font-semibold" style={{ color: '#64748b' }}>
      ⏰ Maximum duration: <span style={{ color: '#0a1628' }}>{item.maxBorrowDays || 7} days</span>
    </p>
    {item.borrowPrice > 0 && (
      <p className="text-sm font-semibold mt-1" style={{ color: '#64748b' }}>
        💰 Total cost: <span style={{ color: '#0a1628' }}>₹{item.borrowPrice * (item.maxBorrowDays || 7)} max</span>
      </p>
    )}
    {item.borrowPrice === 0 && (
      <p className="text-sm font-semibold mt-1" style={{ color: '#2e7d32' }}>
        ✅ Free to borrow — no charges!
      </p>
    )}
  </div>
)}


          {/* Description */}
          <div className="mb-6">
            <h3 className="font-bold text-lg mb-2" style={{ color: '#0a1628' }}>Description</h3>
            <p className="text-gray-600">{item.description}</p>
          </div>

          {/* Owner */}
          <div className="mb-8 p-4 rounded-xl" style={{ backgroundColor: '#f0f4f8' }}>
            <h3 className="font-bold text-sm text-gray-500 mb-1">Listed by</h3>
            <p className="font-bold" style={{ color: '#0a1628' }}>👤 {item.ownerName}</p>
          </div>

{/* Action Buttons */}
{mongoUser?.firebaseUid === item.ownerId ? (
  // Owner sees Edit and Delete buttons
  <div className="flex gap-3">
    <button
      onClick={() => navigate(`/edit-listing/${item._id}`)}
      className="flex-1 py-4 rounded-xl font-bold text-lg border-2 hover:opacity-90 transition"
      style={{ borderColor: '#0a1628', color: '#0a1628' }}
    >
      ✏️ Edit Listing
    </button>
    <button
      onClick={handleDelete}
      disabled={requestLoading}
      className="flex-1 py-4 rounded-xl font-bold text-lg text-white hover:opacity-90 transition"
      style={{ backgroundColor: '#c62828' }}
    >
      {requestLoading ? '⏳ Deleting...' : '🗑️ Delete Listing'}
    </button>
  </div>
) : (
  // Other users see Request button
  <button
    onClick={handleRequest}
    disabled={requestLoading}
    style={{ backgroundColor: requestLoading ? '#94a3b8' : '#0a1628' }}
    className="w-full text-white py-4 rounded-xl font-bold text-lg hover:opacity-90 transition"
  >
    {requestLoading ? '⏳ Sending Request...' : item.transactionType === 'sell' ? '🛒 Request to Buy' : item.transactionType === 'borrow' ? '🔄 Request to Borrow' : '🎁 Request Item'}
  </button>
)}

        </div>
      </div>
    </div>
  )
}

export default ItemDetail