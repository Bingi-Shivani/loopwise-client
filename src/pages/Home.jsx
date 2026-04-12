import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState, useEffect } from 'react'

function Home() {
  const { user } = useAuth()
  const [totalCarbonSaved, setTotalCarbonSaved] = useState(null)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/carbon/community`)
      .then(res => res.json())
      .then(data => setTotalCarbonSaved(data.community?.totalCarbonSaved || 0))
      .catch(() => setTotalCarbonSaved(0))
  }, [])

  return (
    <div style={{ backgroundColor: '#ffffff' }} className="min-h-screen">

      {/* Hero Section */} 
    <div style={{ background: 'linear-gradient(135deg, #0a1628 0%, #0d2040 100%)' }} className="py-20 px-6 text-center">
        <h1 className="text-5xl font-bold text-white mb-4">
          Give Items a <span style={{ color: '#4a9eff' }}>Second Life</span>
        </h1>
        <p className="text-blue-300 text-xl mb-8 max-w-2xl mx-auto">
          Buy, sell, borrow, lend, and donate within your trusted campus community. Save money. Save the planet.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            to="/listings"
            style={{ background: 'linear-gradient(135deg, #4a9eff, #0070f3)' }}
            className="text-white px-8 py-3 rounded-lg font-bold text-lg hover:opacity-90 transition shadow-lg"
          >
            Browse Listings
          </Link>
          {!user && (
            <Link
              to="/login"
              className="text-white px-8 py-3 rounded-lg font-bold text-lg border border-blue-400 hover:bg-blue-900 transition"
            >
              Join Now
            </Link>
          )}
        </div>
      </div>

      {/* Feature Cards */}
      <div className="py-16 px-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12" style={{ color: '#0a1628' }}>
          How LoopWise Works
        </h2>
        <div className="grid grid-cols-3 gap-8">

          {/* Card 1 — Buy & Sell */}
          <div
            className="rounded-xl p-6 text-center cursor-pointer transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
              border: '2px solid #a5d6a7',
              boxShadow: '0 4px 15px rgba(76,175,80,0.15)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-8px)'
              e.currentTarget.style.boxShadow = '0 12px 30px rgba(76,175,80,0.3)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(76,175,80,0.15)'
            }}
          >
            <div className="text-5xl mb-4">🛒</div>
            <h3 className="text-xl font-bold mb-2" style={{ color: '#1b5e20' }}>Buy & Sell</h3>
            <p style={{ color: '#2e7d32' }}>
              Find secondhand items at great prices or sell things you no longer need.
            </p>
          </div>

          {/* Card 2 — Borrow & Lend */}
          <div
            className="rounded-xl p-6 text-center cursor-pointer transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, #e3f2fd, #bbdefb)',
              border: '2px solid #90caf9',
              boxShadow: '0 4px 15px rgba(33,150,243,0.15)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-8px)'
              e.currentTarget.style.boxShadow = '0 12px 30px rgba(33,150,243,0.3)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(33,150,243,0.15)'
            }}
          >
            <div className="text-5xl mb-4">🔄</div>
            <h3 className="text-xl font-bold mb-2" style={{ color: '#0d47a1' }}>Borrow & Lend</h3>
            <p style={{ color: '#1565c0' }}>
              Need something temporarily? Borrow it. Have something idle? Lend it out.
            </p>
          </div>

          {/* Card 3 — Donate */}
          <div
            className="rounded-xl p-6 text-center cursor-pointer transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, #fff3e0, #ffe0b2)',
              border: '2px solid #ffcc80',
              boxShadow: '0 4px 15px rgba(255,152,0,0.15)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-8px)'
              e.currentTarget.style.boxShadow = '0 12px 30px rgba(255,152,0,0.3)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(255,152,0,0.15)'
            }}
          >
            <div className="text-5xl mb-4">🎁</div>
            <h3 className="text-xl font-bold mb-2" style={{ color: '#e65100' }}>Donate</h3>
            <p style={{ color: '#bf360c' }}>
              Give items you no longer need to someone in your campus who does.
            </p>
          </div>

        </div>
      </div>

      {/* Carbon Stats */}
      <div style={{ background: 'linear-gradient(135deg, #0a1628 0%, #0d2040 100%)' }} className="py-12 px-6 text-center">
        <h2 className="text-3xl font-bold text-white mb-8">
          Our Community Impact
        </h2>
        <div className="flex justify-center gap-16">
          <div
            className="px-8 py-6 rounded-2xl"
            style={{ backgroundColor: 'rgba(74,158,255,0.1)', border: '1px solid rgba(74,158,255,0.3)' }}
          >
            <p className="text-5xl font-bold" style={{ color: '#4a9eff' }}>290kg</p>
            <p className="text-blue-300 mt-2">Waste per student/year</p>
          </div>
          <div
            className="px-8 py-6 rounded-2xl"
            style={{ backgroundColor: 'rgba(74,158,255,0.1)', border: '1px solid rgba(74,158,255,0.3)' }}
          >
            <p className="text-5xl font-bold" style={{ color: '#4a9eff' }}>80%</p>
            <p className="text-blue-300 mt-2">Is reusable</p>
          </div>
          <div
            className="px-8 py-6 rounded-2xl"
            style={{ backgroundColor: 'rgba(74,158,255,0.1)', border: '1px solid rgba(74,158,255,0.3)' }}
          >
            <p className="text-5xl font-bold" style={{ color: '#4a9eff' }}>
              {totalCarbonSaved === null ? '...' : `${totalCarbonSaved}kg`}
            </p>
            <p className="text-blue-300 mt-2">CO₂ saved so far</p>
          </div>
        </div>
      </div>

    </div>
  )
}

export default Home