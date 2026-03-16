import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import api from '../utils/api';
import { useAuth } from '../store/useAuth';
import { GoogleLogin } from '@react-oauth/google';
import Footer from '../components/Footer';

export default function LoginPage({ adminMode = false }) {
    useEffect(() => {
        document.title = adminMode ? 'Abhivyakti: Admin Login' : 'Abhivyakti: Student Login';
    }, [adminMode]);
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const navigate = useNavigate();
    const setStudentLogin = useAuth(s => s.setStudentLogin);
    const setAdminLogin = useAuth(s => s.setAdminLogin);

    const loginMutation = useMutation({
        mutationFn: async (credentials) => {
            const { data } = await api.post('/auth/admin/login', { email: credentials.identifier, password: credentials.password });
            return data;
        },
        onSuccess: (data) => {
            setAdminLogin(data.admin, data.token);
            navigate('/admin');
        },
        onError: (error) => {
            setErrorMsg(error.response?.data?.error || 'Login failed. Please check credentials.');
        }
    });

    const googleMutation = useMutation({
        mutationFn: async (credential) => {
            const { data } = await api.post('/auth/google', { credential });
            return data;
        },
        onSuccess: (data) => {
            setStudentLogin(data.student, data.token);
            navigate('/');
        },
        onError: (error) => {
            setErrorMsg(error.response?.data?.error || 'Google Sign-In failed.');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!identifier || !password) { setErrorMsg('Please fill all fields'); return; }
        setErrorMsg('');
        loginMutation.mutate({ identifier, password });
    };

    return (
        <div className="w-full min-h-screen flex flex-col">

            {/* ── Top branding strip ── */}
            <div
                className="w-full px-4 py-3 text-center"
                style={{ borderBottom: '1px solid rgba(192,88,0,0.2)', background: 'rgba(28,15,5,0.6)' }}
            >
                <span className="font-circus text-base sm:text-lg" style={{ color: 'var(--color-cream)' }}>
                    Abhivyakti <span style={{ color: 'var(--color-primary)' }}>Games</span>
                </span>
            </div>

            {/* ── Main content ── */}
            <div className="flex-1 flex flex-col justify-center items-center px-4 py-8 sm:py-12">
                <div className="glass-panel p-5 sm:p-7 md:p-8 rounded-2xl w-full max-w-sm sm:max-w-md animate-fade-in">
                    
                    {/* Logo + heading */}
                    <div className="text-center mb-5 sm:mb-7">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3"
                            style={{ background: 'linear-gradient(135deg, rgba(113,54,0,0.5), rgba(192,88,0,0.25))', border: '1px solid rgba(192,88,0,0.4)' }}>
                            <img src="/logo.png" alt="Logo" style={{ height: '36px', width: '36px', objectFit: 'contain' }} />
                        </div>
                        <h1 className="font-circus text-2xl sm:text-3xl md:text-4xl text-gradient mb-1">
                            {adminMode ? 'Admin Portal' : 'Welcome!'}
                        </h1>
                        <p className="text-xs sm:text-sm" style={{ fontFamily: 'var(--font-body)', color: 'var(--color-cream-muted)' }}>
                            {adminMode
                                ? 'Sign in to manage game stalls'
                                : 'Sign in to play games & earn house points'}
                        </p>
                    </div>

                    {/* About strip (student mode only — helps Razorpay reviewers understand) */}
                    {!adminMode && (
                        <div
                            className="mb-5 p-3 rounded-xl text-xs sm:text-sm text-center"
                            style={{ background: 'rgba(192,88,0,0.08)', border: '1px solid rgba(192,88,0,0.2)', color: 'var(--color-cream-muted)' }}
                        >
                            🎪 Abhivyakti Cultural Fest · Game Stall Payments · UPI / Cards via Razorpay
                        </div>
                    )}

                    {errorMsg && (
                        <div className="p-3 rounded-lg mb-5 text-xs sm:text-sm" style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.5)', color: '#fca5a5' }}>
                            {errorMsg}
                        </div>
                    )}

                    {adminMode ? (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs sm:text-sm font-medium mb-1.5" style={{ color: 'var(--color-cream-muted)' }}>
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    className="w-full rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 focus:outline-none transition-all text-sm"
                                    style={{ background: 'rgba(28,15,5,0.8)', border: '1px solid rgba(192,88,0,0.4)', color: 'var(--color-cream)', fontFamily: 'var(--font-body)' }}
                                    onFocus={e => e.target.style.border = '1px solid rgba(192,88,0,0.9)'}
                                    onBlur={e => e.target.style.border = '1px solid rgba(192,88,0,0.4)'}
                                    placeholder="admin@abhivyaktifest.in"
                                />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium mb-1.5" style={{ color: 'var(--color-cream-muted)' }}>
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 focus:outline-none transition-all text-sm"
                                    style={{ background: 'rgba(28,15,5,0.8)', border: '1px solid rgba(192,88,0,0.4)', color: 'var(--color-cream)', fontFamily: 'var(--font-body)' }}
                                    onFocus={e => e.target.style.border = '1px solid rgba(192,88,0,0.9)'}
                                    onBlur={e => e.target.style.border = '1px solid rgba(192,88,0,0.4)'}
                                    placeholder="••••••••"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loginMutation.isPending}
                                className="w-full font-semibold py-2.5 sm:py-3 px-4 rounded-xl text-sm sm:text-base shadow-lg transform transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                                style={{ background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-primary))', color: 'var(--color-cream)', fontFamily: 'var(--font-body)' }}
                            >
                                {loginMutation.isPending ? 'Authenticating...' : 'Sign In'}
                            </button>
                        </form>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-4 gap-4">
                            <GoogleLogin
                                onSuccess={credentialResponse => {
                                    setErrorMsg('');
                                    googleMutation.mutate(credentialResponse.credential);
                                }}
                                onError={() => {
                                    setErrorMsg('Google Sign-In popup was closed or failed.');
                                }}
                                useOneTap
                                theme="filled_black"
                                shape="pill"
                                size="large"
                                text="continue_with"
                            />
                            {googleMutation.isPending && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ background: 'rgba(28,15,5,0.9)', backdropFilter: 'blur(4px)', left: 0, top: 0 }}>
                                    <div className="text-center">
                                        <svg className="animate-spin h-12 w-12 mx-auto mb-5" style={{ color: 'var(--color-primary)' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <h2 className="font-circus text-xl sm:text-3xl mb-2" style={{ color: 'var(--color-cream)' }}>Authenticating</h2>
                                        <p style={{ color: 'var(--color-cream-muted)' }}>Securely logging you in...</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mt-5 text-center text-xs sm:text-sm" style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                        {!adminMode ? (
                            <Link to="/admin/login" className="underline inline-block hover:opacity-80 transition-opacity" style={{ color: 'var(--color-primary)' }}>
                                Go to Admin Login
                            </Link>
                        ) : (
                            <Link to="/login" className="underline" style={{ color: 'var(--color-primary)' }}>
                                ← Back to Student Login
                            </Link>
                        )}
                    </div>
                </div>

                {/* Policy links directly on login page — important for Razorpay */}
                <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
                    {[
                        { to: '/contact', label: 'Contact' },
                        { to: '/privacy-policy', label: 'Privacy Policy' },
                        { to: '/terms', label: 'Terms' },
                        { to: '/refund-policy', label: 'Refund Policy' },
                    ].map(({ to, label }) => (
                        <Link
                            key={to}
                            to={to}
                            className="text-[10px] sm:text-xs hover:underline transition-colors"
                            style={{ color: 'var(--color-cream-muted)' }}
                        >
                            {label}
                        </Link>
                    ))}
                </div>
            </div>

            <Footer />
        </div>
    );
}
