import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import confetti from 'canvas-confetti'

function CarbonDashboard() {
  const { getToken } = useAuth()
  const [community, setCommunity] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [myCarbon, setMyCarbon] = useState(null)
  const [loading, setLoading] = useState(true)

  const triggerConfetti = () => {
  // Center burst
  confetti({
    particleCount: 300,
    spread: 160,
    origin: { y: 0.5, x: 0.5 },
    colors: ['#4a9eff', '#d4af37', '#0a1628', '#ffffff', '#ff6b6b', '#51cf66']
  })

  // Left side burst
  setTimeout(() => {
    confetti({
      particleCount: 200,
      angle: 60,
      spread: 100,
      origin: { x: 0, y: 0.5 },
      colors: ['#4a9eff', '#d4af37', '#ffffff', '#ff6b6b']
    })
  }, 200)

  // Right side burst
  setTimeout(() => {
    confetti({
      particleCount: 200,
      angle: 120,
      spread: 100,
      origin: { x: 1, y: 0.5 },
      colors: ['#4a9eff', '#d4af37', '#ffffff', '#51cf66']
    })
  }, 400)

  // Top burst
  setTimeout(() => {
    confetti({
      particleCount: 150,
      angle: 270,
      spread: 180,
      origin: { x: 0.5, y: 0 },
      colors: ['#4a9eff', '#d4af37', '#ff6b6b', '#51cf66']
    })
  }, 600)

  // Final shower
  setTimeout(() => {
    confetti({
      particleCount: 400,
      spread: 200,
      origin: { y: 0.3, x: 0.5 },
      gravity: 0.8,
      colors: ['#4a9eff', '#d4af37', '#0a1628', '#ffffff', '#ff6b6b', '#51cf66']
    })
  }, 800)
}

  const fetchData = async () => {
    try {
      const token = await getToken()

      const communityRes = await fetch(`${import.meta.env.VITE_API_URL}/api/carbon/community`)
      const communityData = await communityRes.json()
      setCommunity(communityData.community)
      setLeaderboard(communityData.leaderboard || [])

      const total = communityData.community?.totalCarbonSaved || 0
      const milestones = [50, 100, 250, 500, 1000]
      const exactMilestone = milestones.includes(total)
      if (exactMilestone) {
      setTimeout(() => triggerConfetti(), 1000)
      }

      const myRes = await fetch(`${import.meta.env.VITE_API_URL}/api/carbon/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const myData = await myRes.json()
      setMyCarbon(myData)

    } catch (error) {
      console.log('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const communityTotal = community?.totalCarbonSaved || 0
  const treesEquivalent = Math.round(communityTotal / 21)
  const drivingAvoided = communityTotal * 4
  const nextMilestone = [50, 100, 250, 500, 1000].find(m => m > communityTotal) || 1000
  const progress = Math.min((communityTotal / nextMilestone) * 100, 100)
  const medals = ['🥇', '🥈', '🥉']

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
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold" style={{ color: '#0a1628' }}>
            🌍 Carbon Dashboard
          </h1>
          <button
            onClick={triggerConfetti}
            className="px-4 py-2 rounded-lg text-white text-sm font-semibold"
            style={{ backgroundColor: '#4a9eff' }}
          >
            🎉 Celebrate!
          </button>
        </div>
        <p className="text-gray-500 mb-8">
          Track your campus community's environmental impact
        </p>

        {/* Community Stats */}
        <div
          className="rounded-2xl shadow-md p-8 mb-8 text-white"
          style={{ backgroundColor: '#0a1628' }}
        >
          <h2 className="text-xl font-bold mb-6 text-center">
            Community Total Impact
          </h2>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-5xl font-bold" style={{ color: '#4a9eff' }}>
                {communityTotal} kg
              </p>
              <p className="text-blue-300 mt-2">CO₂ Saved</p>
            </div>
            <div>
              <p className="text-5xl font-bold" style={{ color: '#4a9eff' }}>
                {treesEquivalent} 🌳
              </p>
              <p className="text-blue-300 mt-2">Trees Equivalent</p>
            </div>
            <div>
              <p className="text-5xl font-bold" style={{ color: '#4a9eff' }}>
                {drivingAvoided} km
              </p>
              <p className="text-blue-300 mt-2">Driving Avoided</p>
            </div>
          </div>
        </div>

        {/* Milestone Progress */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: '#0a1628' }}>
            🎯 Next Milestone
          </h2>
          <p className="text-gray-500 mb-3">
            Community is at {communityTotal} kg — next milestone at {nextMilestone} kg
          </p>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="h-4 rounded-full transition-all"
              style={{
                width: `${progress}%`,
                backgroundColor: '#4a9eff'
              }}
            />
          </div>
          <p className="text-right text-sm mt-1" style={{ color: '#4a9eff' }}>
            {Math.round(progress)}% to next milestone
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8">

          {/* Leaderboard */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: '#0a1628' }}>
              🏆 Leaderboard
            </h2>
            {leaderboard.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No data yet</p>
            ) : (
              <div className="flex flex-col gap-3">
                {leaderboard.map((user, index) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between p-3 rounded-xl"
                    style={{ backgroundColor: index < 3 ? '#f0f4f8' : 'white' }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {index < 3 ? medals[index] : `${index + 1}.`}
                      </span>
                      <span className="font-semibold" style={{ color: '#0a1628' }}>
                        {user.name}
                      </span>
                    </div>
                    <span className="font-bold" style={{ color: '#4a9eff' }}>
                      {user.carbonPoints} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Carbon */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: '#0a1628' }}>
              🌱 My Impact
            </h2>
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#e3f2fd' }}>
                <p className="text-3xl font-bold" style={{ color: '#1565c0' }}>
                  {myCarbon?.carbonPoints || 0} pts
                </p>
                <p className="text-blue-600 text-sm mt-1">My Carbon Points</p>
              </div>
              <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#e8f5e9' }}>
                <p className="text-3xl font-bold" style={{ color: '#2e7d32' }}>
                  {myCarbon?.carbonPoints || 0} kg
                </p>
                <p className="text-green-600 text-sm mt-1">CO₂ Saved</p>
              </div>
              <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#fff3e0' }}>
                <p className="text-3xl font-bold" style={{ color: '#e65100' }}>
                  {Math.round((myCarbon?.carbonPoints || 0) / 21)} 🌳
                </p>
                <p className="text-orange-600 text-sm mt-1">Trees Equivalent</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default CarbonDashboard