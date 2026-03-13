import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/useAuth';
import { GoogleOAuthProvider } from '@react-oauth/google';

// Pages
import LoginPage from './pages/LoginPage';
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
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your_google_client_id_here'}>
      <BrowserRouter>
        <div className="min-h-screen text-white flex flex-col items-center">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/login" element={<LoginPage adminMode />} />

            <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
            <Route path="/stall/:id" element={<ProtectedRoute><StallPage /></ProtectedRoute>} />
            <Route path="/receipt" element={<ProtectedRoute><ReceiptPage /></ProtectedRoute>} />

            <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          </Routes>
        </div>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

export default App;
