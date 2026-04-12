import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Listings from './pages/Listings'
import ItemDetail from './pages/ItemDetail'
import MyTransactions from './pages/MyTransactions'
import Profile from './pages/Profile'
import AdminPanel from './pages/AdminPanel'
import CreateListing from './pages/CreateListing'
import CarbonDashboard from './pages/CarbonDashboard'
import EditListing from './pages/EditListing'
//import Checkout from './pages/Checkout'
//import PaymentSuccess from './pages/PaymentSuccess'

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public routes — visible to everyone */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/item/:id" element={<ItemDetail />} />
        

        {/* Protected routes — only after login */}
        <Route path="/my-transactions" element={<ProtectedRoute><MyTransactions /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/create-listing" element={<ProtectedRoute><CreateListing /></ProtectedRoute>} />
        <Route path="/carbon" element={<ProtectedRoute><CarbonDashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminPanel /></ProtectedRoute>} />
        <Route path="/edit-listing/:id" element={<ProtectedRoute><EditListing /></ProtectedRoute>} />
      
      </Routes>
    </BrowserRouter>
  )
}

export default App