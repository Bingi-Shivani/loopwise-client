import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

function Profile() {
  const { mongoUser, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (!mongoUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#f0f4f8' }} className="min-h-screen px-6 py-8">
      <div className="max-w-3xl mx-auto">

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-6">
          <div className="flex items-center gap-6">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white"
              style={{ backgroundColor: '#0a1628' }}
            >
              {mongoUser.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: '#0a1628' }}>
                {mongoUser.name}
              </h1>
              <p className="text-gray-500">{mongoUser.email}</p>
              <span
                className="text-xs font-bold px-2 py-1 rounded-full mt-1 inline-block"
                style={{
                  backgroundColor: mongoUser.borrowPrivilege === 'active' ? '#e8f5e9' : '#ffebee',
                  color: mongoUser.borrowPrivilege === 'active' ? '#2e7d32' : '#c62828'
                }}
              >
                {mongoUser.borrowPrivilege === 'active' ? '✅ Borrow Privilege Active' : '🚫 Borrow Restricted'}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <p className="text-4xl font-bold" style={{ color: '#4a9eff' }}>
              {mongoUser.carbonPoints}
            </p>
            <p className="text-gray-500 text-sm mt-1">Carbon Points</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <p className="text-4xl font-bold" style={{ color: '#4a9eff' }}>
              {mongoUser.totalTransactions}
            </p>
            <p className="text-gray-500 text-sm mt-1">Total Transactions</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <p className="text-4xl font-bold" style={{ color: '#4a9eff' }}>
              🔥{mongoUser.streak?.count || 0}
            </p>
            <p className="text-gray-500 text-sm mt-1">Day Streak</p>
          </div>
        </div>

        {/* Carbon Impact */}
        <div
          className="rounded-2xl shadow-md p-6 mb-6 text-white"
          style={{ backgroundColor: '#0a1628' }}
        >
          <h2 className="text-xl font-bold mb-4">🌍 Your Carbon Impact</h2>
          <div className="flex justify-around">
            <div className="text-center">
              <p className="text-3xl font-bold" style={{ color: '#4a9eff' }}>
                {mongoUser.carbonPoints} kg
              </p>
              <p className="text-blue-300 text-sm mt-1">CO₂ Saved</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold" style={{ color: '#4a9eff' }}>
                {Math.round(mongoUser.carbonPoints / 21)} 🌳
              </p>
              <p className="text-blue-300 text-sm mt-1">Trees Equivalent</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold" style={{ color: '#4a9eff' }}>
                {mongoUser.carbonPoints * 4} km
              </p>
              <p className="text-blue-300 text-sm mt-1">Driving Avoided</p>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold mb-4" style={{ color: '#0a1628' }}>
            🏆 My Badges
          </h2>
          {mongoUser.badges && mongoUser.badges.length > 0 ? (
            <div className="flex gap-3 flex-wrap">
              {mongoUser.badges.map((badge, index) => (
                <span
                  key={index}
                  className="px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ backgroundColor: '#e3f2fd', color: '#1565c0' }}
                >
                  {badge}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">
              No badges yet — complete transactions to earn badges! 🎯
            </p>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full py-3 rounded-xl font-bold text-lg border-2 hover:opacity-80 transition"
          style={{ borderColor: '#c62828', color: '#c62828' }}
        >
          Logout
        </button>

      </div>
    </div>
  )
}

export default Profile