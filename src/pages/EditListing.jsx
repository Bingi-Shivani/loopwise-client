import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function EditListing() {
  const { id } = useParams()
  const { getToken } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    condition: '',
    transactionType: '',
    price: '',
    maxBorrowDays: '7',
    borrowPrice: '0',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchItem()
  }, [id])

  const fetchItem = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/items/${id}`)
      const data = await res.json()
      if (res.ok) {
        const item = data.item
        setFormData({
          title: item.title,
          description: item.description,
          category: item.category,
          condition: item.condition,
          transactionType: item.transactionType,
          price: item.price || '',
          maxBorrowDays: item.maxBorrowDays || '7',
          borrowPrice: item.borrowPrice || '0',
        })
      }
    } catch (error) {
      console.log('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async () => {
    setError('')
    setSaving(true)

    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/items/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          category: formData.category,
          condition: formData.condition,
          price: formData.transactionType === 'sell' ? Number(formData.price) : null,
          maxBorrowDays: formData.transactionType === 'borrow' ? Number(formData.maxBorrowDays) : null,
          borrowPrice: formData.transactionType === 'borrow' ? Number(formData.borrowPrice) : 0,
        })
      })

      const data = await res.json()
      if (res.ok) {
        alert('✅ Listing updated!')
        navigate(`/item/${id}`)
      } else {
        setError(data.message || 'Something went wrong!')
      }
    } catch (error) {
      setError('Failed to update listing!')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-4xl">⏳</p>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#f0f4f8' }} className="min-h-screen px-6 py-8">
      <div className="max-w-2xl mx-auto">

        <h1 className="text-3xl font-bold mb-2" style={{ color: '#0a1628' }}>
          Edit Listing
        </h1>
        <p className="text-gray-500 mb-8">Update your listing details</p>

        <div className="bg-white rounded-2xl shadow-md p-8">

          {error && (
            <div className="p-4 rounded-xl mb-6" style={{ backgroundColor: '#ffebee', color: '#c62828' }}>
              ⚠️ {error}
            </div>
          )}

          <div className="flex flex-col gap-4">

            <div>
              <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
                >
                  <option value="electronics">Electronics</option>
                  <option value="books">Books</option>
                  <option value="clothing">Clothing</option>
                  <option value="tools">Tools</option>
                  <option value="furniture">Furniture</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Condition</label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select>
              </div>
            </div>

            {formData.transactionType === 'sell' && (
              <div>
                <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
                />
              </div>
            )}

            {formData.transactionType === 'borrow' && (
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Maximum Borrow Duration (days)</label>
                  <select
                    name="maxBorrowDays"
                    value={formData.maxBorrowDays}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
                  >
                    <option value="1">1 day</option>
                    <option value="2">2 days</option>
                    <option value="3">3 days</option>
                    <option value="5">5 days</option>
                    <option value="7">7 days</option>
                    <option value="14">14 days</option>
                    <option value="30">30 days</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Borrowing Fee (₹ per day)</label>
                  <input
                    type="number"
                    name="borrowPrice"
                    value={formData.borrowPrice}
                    onChange={handleChange}
                    min="0"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-2">
              <button
                onClick={() => navigate(`/item/${id}`)}
                className="flex-1 py-4 rounded-xl font-bold text-lg border-2 hover:opacity-90 transition"
                style={{ borderColor: '#0a1628', color: '#0a1628' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={saving}
                className="flex-1 py-4 rounded-xl font-bold text-lg text-white hover:opacity-90 transition"
                style={{ backgroundColor: saving ? '#94a3b8' : '#0a1628' }}
              >
                {saving ? '⏳ Saving...' : '✅ Save Changes'}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default EditListing