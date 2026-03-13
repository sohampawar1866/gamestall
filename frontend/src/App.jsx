import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/useAuth';

// Pages
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HomePage from './pages/HomePage';
import StallPage from './pages/StallPage';
import ReceiptPage from './pages/ReceiptPage';
import AdminDashboard from './pages/admin/AdminDashboard';

// Simple Route Guards
const ProtectedRoute = ({ children }) => {
  const token = useAuth((state) => state.token);
  return token ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { token, isAdmin } = useAuth();
  return (token && isAdmin) ? children : <Navigate to="/admin/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen text-white flex flex-col items-center">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin/login" element={<LoginPage adminMode />} />

          {/* Unimplemented pages mapped to dummy divs for now */}
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/stall/:id" element={<ProtectedRoute><StallPage /></ProtectedRoute>} />
          <Route path="/receipt" element={<ProtectedRoute><ReceiptPage /></ProtectedRoute>} />

          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
