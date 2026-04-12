import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function CreateListing() {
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
  const [image, setImage] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiSuggested, setAiSuggested] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setImageFile(file)
    setImage(URL.createObjectURL(file))
    setAiLoading(true)
    setAiSuggested(false)

    try {
      // Convert image to base64
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64 = reader.result.split(',')[1]
        const mimeType = file.type

        const token = await getToken()
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/upload/analyze-image`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ imageBase64: base64, mimeType })
        })

        const data = await res.json()

        if (res.ok) {
          setFormData(prev => ({
            ...prev,
            title: data.title || prev.title,
            description: data.description || prev.description,
            category: data.category?.toLowerCase() || prev.category,
            condition: data.condition?.toLowerCase() || prev.condition,
            price: data.suggestedPrice ? String(data.suggestedPrice) : prev.price,
          }))
          setAiSuggested(true)
        }

        setAiLoading(false)
      }
      reader.readAsDataURL(file)

    } catch (err) {
      console.error('AI analysis failed:', err)
      setAiLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async () => {
    console.log('Form data:', formData)
    setError('')

    if (!formData.title || !formData.description || !formData.category || !formData.condition || !formData.transactionType) {
      setError('Please fill in all fields!')
      return
    }

    if (formData.transactionType === 'sell' && !formData.price) {
      setError('Please enter a price for sell listings!')
      return
    }

    setLoading(true)

    try {
      const token = await getToken()
      let imageUrl = null

      // Upload image if selected
      if (imageFile) {
        const formDataImg = new FormData()
        formDataImg.append('image', imageFile)

        const uploadRes = await fetch(`${import.meta.env.VITE_API_URL}/api/upload`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formDataImg
        })

        const uploadData = await uploadRes.json()
        if (uploadRes.ok) {
          imageUrl = uploadData.imageUrl
        }
      }

      // Create listing
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          category: formData.category,
          condition: formData.condition,
          transactionType: formData.transactionType,
          price: formData.price ? Number(formData.price) : null,
          images: imageUrl ? [imageUrl] : [],
          maxBorrowDays: formData.transactionType === 'borrow' ? Number(formData.maxBorrowDays) : null,
          borrowPrice: formData.transactionType === 'borrow' ? Number(formData.borrowPrice) : 0
        })
      })

      const data = await res.json()

      if (res.ok) {
        navigate('/listings')
      } else {
        setError(data.message || 'Something went wrong!')
      }

    } catch (error) {
      setError('Failed to create listing. Try again!')
    }

    setLoading(false)
  }

  return (
    <div style={{ backgroundColor: '#f0f4f8' }} className="min-h-screen px-6 py-8">
      <div className="max-w-2xl mx-auto">

        <h1 className="text-3xl font-bold mb-2" style={{ color: '#0a1628' }}>
          Create Listing
        </h1>
        <p className="text-gray-500 mb-8">
          Upload a photo and our AI will fill in the details for you
        </p>

        <div className="bg-white rounded-2xl shadow-md p-8">

          {/* Image Upload */}
          <div className="mb-6">
            <label className="block font-bold mb-2" style={{ color: '#0a1628' }}>
              Item Photo
            </label>
            <div
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 transition"
              onClick={() => document.getElementById('imageInput').click()}
            >
              {image ? (
                <img src={image} alt="preview" className="max-h-48 mx-auto rounded-lg" />
              ) : (
                <div>
                  <p className="text-4xl mb-2">📸</p>
                  <p className="text-gray-500">Click to upload item photo</p>
                  <p className="text-gray-400 text-sm mt-1">AI will auto-fill details</p>
                </div>
              )}
            </div>
            <input
              id="imageInput"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>

          {/* AI Loading */}
          {aiLoading && (
            <div className="flex items-center gap-3 p-4 rounded-xl mb-6" style={{ backgroundColor: '#e3f2fd' }}>
              <div className="animate-spin text-2xl">⚙️</div>
              <p style={{ color: '#1565c0' }} className="font-semibold">
                AI is analyzing your image...
              </p>
            </div>
          )}

          {/* AI Suggested Badge */}
          {aiSuggested && !aiLoading && (
            <div className="flex items-center gap-3 p-4 rounded-xl mb-6" style={{ backgroundColor: '#e8f5e9' }}>
              <p className="text-2xl">✅</p>
              <p style={{ color: '#2e7d32' }} className="font-semibold">
                AI has filled in the details — review and adjust if needed
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-4 rounded-xl mb-6" style={{ backgroundColor: '#ffebee', color: '#c62828' }}>
              ⚠️ {error}
            </div>
          )}

          {/* Form Fields */}
          <div className="flex flex-col gap-4">

            <div>
              <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Scientific Calculator"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your item..."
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
                  <option value="">Select Category</option>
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
                  <option value="">Select Condition</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold mb-2 text-sm" style={{ color: '#0a1628' }}>Transaction Type</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'sell', label: '🛒 Buy/Sell', desc: 'Set a price' },
                  { value: 'borrow', label: '🔄 Borrow/Lend', desc: 'Free, temporary' },
                  { value: 'donate', label: '🎁 Donate', desc: 'Completely free' },
                ].map(type => (
                  <div
                    key={type.value}
                    onClick={() => setFormData(prev => ({ ...prev, transactionType: type.value }))}
                    className="border-2 rounded-xl p-3 text-center cursor-pointer transition"
                    style={{
                      borderColor: formData.transactionType === type.value ? '#4a9eff' : '#e5e7eb',
                      backgroundColor: formData.transactionType === type.value ? '#e3f2fd' : 'white'
                    }}
                  >
                    <p className="font-bold text-sm" style={{ color: '#0a1628' }}>{type.label}</p>
                    <p className="text-gray-400 text-xs mt-1">{type.desc}</p>
                  </div>
                ))}
              </div>
            </div>

{formData.transactionType === 'borrow' && (
  <div className="flex flex-col gap-4">
    <div>
      <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>
        Maximum Borrow Duration (days)
      </label>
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

    {/* Borrow Price */}
    <div>
      <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>
        Borrowing Fee (₹ per day)
      </label>
      <p className="text-gray-400 text-xs mb-2">Leave 0 for free borrowing</p>
      <input
        type="number"
        name="borrowPrice"
        value={formData.borrowPrice}
        onChange={handleChange}
        min="0"
        placeholder="0 = Free, or enter amount per day"
        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
      />
    </div>
  </div>
)}
            {formData.transactionType === 'sell' && (
              <div>
                <label className="block font-bold mb-1 text-sm" style={{ color: '#0a1628' }}>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Enter price in rupees"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400"
                />
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{ backgroundColor: loading ? '#94a3b8' : '#0a1628' }}
              className="w-full text-white py-4 rounded-xl font-bold text-lg hover:opacity-90 transition mt-2"
            >
              {loading ? '⏳ Uploading & Submitting...' : '🚀 Submit Listing'}
            </button>

          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateListing