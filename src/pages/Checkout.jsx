import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Checkout() {
  const { transactionId } = useParams()
  const { getToken } = useAuth()
  const navigate = useNavigate()

  const [orderData, setOrderData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    createOrder()
  }, [])

  // Load Razorpay script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (document.getElementById('razorpay-script')) return resolve(true)
      const script = document.createElement('script')
      script.id = 'razorpay-script'
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const createOrder = async () => {
    try {
      const token = await getToken()
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/payment/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ transactionId })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setOrderData(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    setPaying(true)
    const loaded = await loadRazorpayScript()

    if (!loaded) {
      alert('❌ Failed to load payment gateway. Check your internet connection.')
      setPaying(false)
      return
    }

    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'LoopWise',
      description: `Payment for ${orderData.itemName}`,
      order_id: orderData.orderId,
      handler: async (response) => {
        // Payment successful — verify on backend
        try {
          const token = await getToken()
          const res = await fetch(`${import.meta.env.VITE_API_URL}/api/payment/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              transactionId
            })
          })

          const data = await res.json()
          if (res.ok) {
            navigate(`/payment-success/${transactionId}`, {
              state: {
                itemName: orderData.itemName,
                amount: orderData.amount / 100,
                transactionType: orderData.transactionType,
                paymentId: response.razorpay_payment_id
              }
            })
          } else {
            alert(`❌ ${data.message}`)
            setPaying(false)
          }
        } catch (err) {
          alert('❌ Verification failed. Contact support.')
          setPaying(false)
        }
      },
      prefill: {},
      theme: { color: '#0a1628' },
      modal: {
        ondismiss: () => {
          setPaying(false)
        }
      }
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f0f4f8' }}>
      <div className="text-center">
        <p className="text-5xl mb-4">⏳</p>
        <p className="text-gray-500 font-semibold">Preparing your order...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f0f4f8' }}>
      <div className="text-center bg-white rounded-2xl p-8 shadow-md max-w-sm">
        <p className="text-5xl mb-4">❌</p>
        <p className="text-red-500 font-semibold mb-4">{error}</p>
        <button onClick={() => navigate('/my-transactions')}
          className="text-blue-500 underline">Back to Transactions</button>
      </div>
    </div>
  )

  const amountInRupees = orderData.amount / 100

  return (
    <div style={{ backgroundColor: '#f0f4f8' }} className="min-h-screen px-6 py-10">
      <div className="max-w-md mx-auto">

        {/* Header */}
        <h1 className="text-2xl font-bold mb-6 text-center" style={{ color: '#0a1628' }}>
          🛒 Order Summary
        </h1>

        {/* Item Card */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden mb-4">
          {orderData.itemImage && (
            <img src={orderData.itemImage} alt={orderData.itemName}
              className="w-full h-48 object-contain bg-gray-50 p-4" />
          )}
          <div className="p-6">
            <h2 className="text-xl font-bold mb-1" style={{ color: '#0a1628' }}>
              {orderData.itemName}
            </h2>
            <p className="text-gray-500 text-sm mb-4">Sold by {orderData.ownerName}</p>

            {/* Price Breakdown */}
            <div className="border-t pt-4">
              <div className="flex justify-between text-sm text-gray-500 mb-2">
                <span>Item Price</span>
                <span>₹{amountInRupees}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 mb-2">
                <span>Platform Fee</span>
                <span className="text-green-600 font-semibold">FREE</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-3 mt-2"
                style={{ color: '#0a1628' }}>
                <span>Total</span>
                <span>₹{amountInRupees}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Type Badge */}
        <div className="bg-white rounded-2xl shadow-md p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">
            {orderData.transactionType === 'sell' ? '🛒' : '🔄'}
          </span>
          <div>
            <p className="font-semibold text-sm" style={{ color: '#0a1628' }}>
              {orderData.transactionType === 'sell' ? 'Buying this item' : 'Borrowing this item'}
            </p>
            <p className="text-xs text-gray-400">
              {orderData.transactionType === 'sell'
                ? 'One-time payment'
                : 'Rental fee for full duration'}
            </p>
          </div>
        </div>

        {/* Pay Button */}
        <button
          onClick={handlePayment}
          disabled={paying}
          className="w-full py-4 rounded-2xl font-bold text-lg text-white hover:opacity-90 transition"
          style={{ backgroundColor: paying ? '#94a3b8' : '#0a1628' }}
        >
          {paying ? '⏳ Opening Payment...' : `Pay ₹${amountInRupees} Now`}
        </button>

        <p className="text-center text-xs text-gray-400 mt-4">
          🔒 Secured by Razorpay · UPI · Cards · Netbanking
        </p>
      </div>
    </div>
  )
}

export default Checkout