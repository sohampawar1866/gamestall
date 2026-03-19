import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from './store/useAuth';
import { GoogleOAuthProvider } from '@react-oauth/google';

// Pages
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import StallPage from './pages/StallPage';
import ReceiptPage from './pages/ReceiptPage';
import HistoryPage from './pages/HistoryPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import InstructionsPage from './pages/admin/InstructionsPage';
import HouseRankingsPage from './pages/HouseRankingsPage';
import ContactPage from './pages/ContactPage';
import { PrivacyPolicyPage, TermsPage, RefundPolicyPage } from './pages/PolicyPages';
import DeveloperPage from './pages/DeveloperPage';

// Simple Route Guards
const ProtectedRoute = ({ children }) => {
  const token = useAuth((state) => state.token);
  return token ? children : <Navigate to="/login" replace />;
};

// Prevent already-logged-in users from accessing login pages
const GuestOnlyRoute = ({ children, adminRoute = false }) => {
  const { token, isAdmin } = useAuth();
  if (!token) return children;
  if (adminRoute && isAdmin) return <Navigate to="/admin" replace />;
  if (!adminRoute && !isAdmin) return <Navigate to="/" replace />;
  return children;
};

function RequireAdmin({ children }) {
  const { token, isAdmin } = useAuth();
  if (!token || !isAdmin) return <Navigate to="/admin/login" />;
  return children;
}

function GlobalAuthListener() {
  const navigate = useNavigate();
  useEffect(() => {
    const handleAuthExpired = () => {
      navigate('/login');
    };
    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, [navigate]);

  return null;
}

const queryClient = new QueryClient();

function App() {
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    // Delay route resolution for one tick to allow localStorage sync after deep-link returns
    const timer = setTimeout(() => setIsHydrating(false), 50);
    return () => clearTimeout(timer);
  }, []);

  if (isHydrating) {
    return <div className="min-h-screen" style={{ background: '#110904' }} />;
  }

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your_google_client_id_here'}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <GlobalAuthListener />
          <div className="min-h-screen text-white flex flex-col overflow-x-hidden w-full">
            <Routes>
              <Route path="/login" element={<GuestOnlyRoute><LoginPage /></GuestOnlyRoute>} />
              <Route path="/admin/login" element={<GuestOnlyRoute adminRoute><LoginPage adminMode /></GuestOnlyRoute>} />
              <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
              <Route path="/house/:id" element={<ProtectedRoute><HouseRankingsPage /></ProtectedRoute>} />
              <Route path="/stall/:id" element={<ProtectedRoute><StallPage /></ProtectedRoute>} />
              <Route path="/receipt" element={<ProtectedRoute><ReceiptPage /></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />

              <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
              <Route path="/admin/instructions" element={<RequireAdmin><InstructionsPage /></RequireAdmin>} />

              {/* Public policy pages - no auth required */}
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/refund-policy" element={<RefundPolicyPage />} />
              <Route path="/developer" element={<DeveloperPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </QueryClientProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
