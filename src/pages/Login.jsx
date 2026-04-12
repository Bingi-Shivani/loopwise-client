import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth'

function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async () => {
  setError('')
  setLoading(true)
  try {
    if (isLogin) {
      await signInWithEmailAndPassword(auth, email, password)
    } else {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(userCredential.user, { displayName: name })

      // Save user to MongoDB
      const token = await userCredential.user.getIdToken()
      await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          email,
          firebaseUid: userCredential.user.uid
        })
      })
    }
    navigate('/')
  } catch (err) {
    setError(err.message)
  }
  setLoading(false)
}

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{
  background: 'linear-gradient(135deg, #020818 0%, #0a1628 40%, #0d1f3c 100%)'
}}
    >
      {/* Floating background emojis */}
      <div style={{ position: 'absolute', top: '8%', left: '6%', fontSize: '70px', opacity: 0.08, transform: 'rotate(-15deg)' }}>♻️</div>
      <div style={{ position: 'absolute', top: '15%', right: '8%', fontSize: '90px', opacity: 0.07, transform: 'rotate(10deg)' }}>🌍</div>
      <div style={{ position: 'absolute', bottom: '10%', left: '8%', fontSize: '80px', opacity: 0.08, transform: 'rotate(20deg)' }}>📦</div>
      <div style={{ position: 'absolute', bottom: '20%', right: '6%', fontSize: '70px', opacity: 0.07, transform: 'rotate(-10deg)' }}>🔄</div>
      <div style={{ position: 'absolute', top: '45%', left: '3%', fontSize: '60px', opacity: 0.06 }}>🎁</div>
      <div style={{ position: 'absolute', top: '5%', right: '25%', fontSize: '50px', opacity: 0.06 }}>⚡</div>

      {/* Gold glow circles */}
      <div style={{
        position: 'absolute', top: '-200px', left: '-200px',
        width: '600px', height: '600px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', bottom: '-200px', right: '-200px',
        width: '600px', height: '600px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(212,175,55,0.06) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '800px', height: '800px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(74,158,255,0.04) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      {/* Card */}
      <div
        className="w-full max-w-md rounded-3xl p-8 relative z-10"
        style={{
          background: 'linear-gradient(145deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)',
          backdropFilter: 'blur(30px)',
          border: '1px solid rgba(212,175,55,0.25)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 40px rgba(212,175,55,0.05), inset 0 1px 0 rgba(255,255,255,0.1)'
        }}
        onMouseEnter={e => {
             e.currentTarget.style.transform = 'translateY(-6px)'
             e.currentTarget.style.boxShadow = '0 40px 100px rgba(0,0,0,0.18), 0 0 60px rgba(212,175,55,0.2)'
            }}
            onMouseLeave={e => {
             e.currentTarget.style.transform = 'translateY(0)'
             e.currentTarget.style.boxShadow = '0 30px 80px rgba(0,0,0,0.12), 0 0 40px rgba(212,175,55,0.1)'
            }}
      >
        {/* Top gold line */}
        <div style={{
          position: 'absolute', top: 0, left: '10%', right: '10%', height: '2px',
          background: 'linear-gradient(90deg, transparent, #d4af37, transparent)',
          borderRadius: '2px'
        }} />

        {/* Logo */}
        <div className="text-center mb-8">
          <div style={{ fontSize: '40px', marginBottom: '8px' }}>
            {isLogin ? '✨' : '🌱'}
          </div>
          <h1 className="text-4xl font-bold mb-2 text-white">
            Loop<span style={{ color: '#d4af37' }}>Wise</span>
          </h1>
          <p style={{ color: '#94a3b8' }}>
            {isLogin ? 'Welcome back! Login to continue' : 'Join your campus community today'}
          </p>
        </div>

        {/* Toggle */}
        <div
          className="flex mb-6 p-1 rounded-xl"
          style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          onMouseEnter={e => {
             e.currentTarget.style.transform = 'translateY(-6px)'
             e.currentTarget.style.boxShadow = '0 40px 100px rgba(0,0,0,0.18), 0 0 60px rgba(212,175,55,0.2)'
            }}
            onMouseLeave={e => {
             e.currentTarget.style.transform = 'translateY(0)'
             e.currentTarget.style.boxShadow = '0 30px 80px rgba(0,0,0,0.12), 0 0 40px rgba(212,175,55,0.1)'
            }}
        >
          <button
            onClick={() => setIsLogin(true)}
            className="flex-1 py-2 rounded-lg font-semibold transition"
            style={{
              background: isLogin ? 'linear-gradient(135deg, #d4af37, #b8960c)' : 'transparent',
              color: isLogin ? '#0a1628' : '#94a3b8',
              boxShadow: isLogin ? '0 4px 12px rgba(212,175,55,0.4)' : 'none',
              fontWeight: isLogin ? '700' : '500'
            }}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className="flex-1 py-2 rounded-lg font-semibold transition"
            style={{
              background: !isLogin ? 'linear-gradient(135deg, #d4af37, #b8960c)' : 'transparent',
              color: !isLogin ? '#0a1628' : '#94a3b8',
              boxShadow: !isLogin ? '0 4px 12px rgba(212,175,55,0.4)' : 'none',
              fontWeight: !isLogin ? '700' : '500'
            }}
          >
            Register
          </button>
        </div>

        {/* Error */}
        {error && (
          <div
            className="px-4 py-3 rounded-xl mb-4 text-sm"
            style={{
              backgroundColor: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              color: '#fca5a5'
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <div className="flex flex-col gap-4">

          {!isLogin && (
            <div className="relative" >
              <span className="absolute left-3 top-3.5">👤</span>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl focus:outline-none transition"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(212,175,55,0.2)',
                  color: 'white'
                }}
                onFocus={e => e.target.style.border = '1px solid #d4af37'}
                onBlur={e => e.target.style.border = '1px solid rgba(212,175,55,0.2)'}
              />
            </div>
          )}

          <div className="relative">
            <span className="absolute left-3 top-3.5">📧</span>
            <input
              type="email"
              placeholder="Campus Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl focus:outline-none transition"
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(212,175,55,0.2)',
                color: 'white'
              }}
              onFocus={e => e.target.style.border = '1px solid #d4af37'}
              onBlur={e => e.target.style.border = '1px solid rgba(212,175,55,0.2)'}
            />
          </div>

          <div className="relative">
            <span className="absolute left-3 top-3.5">🔒</span>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full pl-10 pr-12 py-3 rounded-xl focus:outline-none transition"
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(212,175,55,0.2)',
                color: 'white'
              }}
              onFocus={e => e.target.style.border = '1px solid #d4af37'}
              onBlur={e => e.target.style.border = '1px solid rgba(212,175,55,0.2)'}
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3"
              style={{ fontSize: '20px' }}
            >
              {showPassword ? '👁️' : '🙈'}
            </button>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-lg transition mt-2"
            style={{
              background: loading ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #d4af37, #b8960c)',
              color: loading ? '#94a3b8' : '#0a1628',
              boxShadow: loading ? 'none' : '0 4px 20px rgba(212,175,55,0.4)',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: '800'
            }}
          >
            {loading ? '⏳ Please wait...' : isLogin ? '🚀 Login' : '✨ Create Account'}
          </button>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: '#64748b' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="font-bold"
            style={{ color: '#d4af37' }}
          >
            {isLogin ? 'Register here' : 'Login here'}
          </button>
        </p>

        {/* Bottom gold line */}
        <div style={{
          position: 'absolute', bottom: 0, left: '10%', right: '10%', height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.3), transparent)',
        }} />

      </div>
    </div>
  )
}

export default Login