import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { user, logout, mongoUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav 
      className="px-8 py-4 flex items-center justify-between shadow-lg"
      style={{ 
        background: 'linear-gradient(135deg, #0a1628 0%, #0d2040 50%, #0a1628 100%)',
        borderBottom: '1px solid #1e3a5f'
      }}
    >
      
      {/* Logo */}
      <Link to="/" className="text-2xl font-bold text-white flex items-center gap-2">
        <span style={{ color: '#4a9eff' }}>♻</span>
        <span>Loop<span style={{ color: '#4a9eff' }}>Wise</span></span>
      </Link>

      {/* Navigation Links */}
      <div className="flex items-center gap-1">
        <Link
          to="/"
          className="px-4 py-2 rounded-lg font-semibold transition text-sm"
          style={{
            backgroundColor: isActive('/') ? 'rgba(74,158,255,0.2)' : 'transparent',
            color: isActive('/') ? '#4a9eff' : '#93c5fd',
            border: isActive('/') ? '1px solid rgba(74,158,255,0.4)' : '1px solid transparent'
          }}
        >
          🏠 Home
        </Link>
        <Link
          to="/listings"
          className="px-4 py-2 rounded-lg font-semibold transition text-sm"
          style={{
            backgroundColor: isActive('/listings') ? 'rgba(74,158,255,0.2)' : 'transparent',
            color: isActive('/listings') ? '#4a9eff' : '#93c5fd',
            border: isActive('/listings') ? '1px solid rgba(74,158,255,0.4)' : '1px solid transparent'
          }}
        >
          📦 Listings
        </Link>

        {user && (
          <>
            <Link
              to="/my-transactions"
              className="px-4 py-2 rounded-lg font-semibold transition text-sm"
              style={{
                backgroundColor: isActive('/my-transactions') ? 'rgba(74,158,255,0.2)' : 'transparent',
                color: isActive('/my-transactions') ? '#4a9eff' : '#93c5fd',
                border: isActive('/my-transactions') ? '1px solid rgba(74,158,255,0.4)' : '1px solid transparent'
              }}
            >
              🔄 My Transactions
            </Link>
            <Link
              to="/carbon"
              className="px-4 py-2 rounded-lg font-semibold transition text-sm"
              style={{
                backgroundColor: isActive('/carbon') ? 'rgba(74,158,255,0.2)' : 'transparent',
                color: isActive('/carbon') ? '#4a9eff' : '#93c5fd',
                border: isActive('/carbon') ? '1px solid rgba(74,158,255,0.4)' : '1px solid transparent'
              }}
            >
              🌍 Carbon
            </Link>
            <Link
              to="/profile"
              className="px-4 py-2 rounded-lg font-semibold transition text-sm"
              style={{
                backgroundColor: isActive('/profile') ? 'rgba(74,158,255,0.2)' : 'transparent',
                color: isActive('/profile') ? '#4a9eff' : '#93c5fd',
                border: isActive('/profile') ? '1px solid rgba(74,158,255,0.4)' : '1px solid transparent'
              }}
            >
              👤 Profile
            </Link>

            {/* Admin link — only for admin users */}
            {mongoUser?.role === 'admin' && (
              <Link
                to="/admin"
                className="px-4 py-2 rounded-lg font-semibold transition text-sm"
                style={{
                  backgroundColor: isActive('/admin') ? 'rgba(74,158,255,0.2)' : 'transparent',
                  color: isActive('/admin') ? '#4a9eff' : '#93c5fd',
                  border: isActive('/admin') ? '1px solid rgba(74,158,255,0.4)' : '1px solid transparent'
                }}
              >
                ⚙️ Admin
              </Link>
            )}
          </>
        )}
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3">
        {user ? (
          <>
            <Link
              to="/create-listing"
              className="text-white px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition text-sm flex items-center gap-1"
              style={{ 
                background: 'linear-gradient(135deg, #4a9eff, #0070f3)',
                boxShadow: '0 2px 8px rgba(74,158,255,0.4)'
              }}
            >
              + Create Listing
            </Link>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{ 
                backgroundColor: 'rgba(74,158,255,0.1)',
                border: '1px solid rgba(74,158,255,0.3)'
              }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ 
                  background: 'linear-gradient(135deg, #4a9eff, #0070f3)',
                }}
              >
                {(user.displayName || user.email)[0].toUpperCase()}
              </div>
              <span className="text-blue-300 text-sm font-semibold">
                {mongoUser?.name || user.displayName || user.email.split('@')[0]}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm px-3 py-2 rounded-lg font-semibold transition"
              style={{ 
                color: '#ff6b6b',
                border: '1px solid rgba(255,107,107,0.4)',
                backgroundColor: 'rgba(255,107,107,0.1)'
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="text-white px-5 py-2 rounded-lg font-semibold hover:opacity-90 transition text-sm"
            style={{ 
              background: 'linear-gradient(135deg, #4a9eff, #0070f3)',
              boxShadow: '0 2px 8px rgba(74,158,255,0.4)'
            }}
          >
            Login / Register
          </Link>
        )}
      </div>

    </nav>
  )
}

export default Navbar