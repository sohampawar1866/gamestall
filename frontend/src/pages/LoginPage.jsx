import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import api from '../utils/api';
import { useAuth } from '../store/useAuth';
import { GoogleLogin } from '@react-oauth/google';

export default function LoginPage({ adminMode = false }) {
    useEffect(() => {
        document.title = adminMode ? 'Admin Login — Abhivyakti' : 'Student Login — Abhivyakti';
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
        <div className="w-full flex justify-center items-center min-h-[90vh] py-4 sm:py-8">
            <div className="glass-panel p-4 sm:p-6 md:p-8 rounded-2xl w-full max-w-md animate-fade-in mx-3 sm:mx-4">
                <div className="text-center mb-4 sm:mb-6 md:mb-8">
                    <h1 className="font-circus text-3xl sm:text-4xl md:text-5xl text-gradient mb-1 sm:mb-2">Abhivyakti</h1>
                    <p className="text-xs sm:text-sm" style={{ fontFamily: 'var(--font-body)', color: 'var(--color-cream-muted)' }}>
                        {adminMode ? 'Game Stalls Admin Login' : 'Student Login to Play'}
                    </p>
                </div>

                {errorMsg && (
                    <div className="p-3 rounded-lg mb-6 text-sm" style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.5)', color: '#fca5a5' }}>
                        {errorMsg}
                    </div>
                )}

                {adminMode ? (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-cream-muted)' }}>
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                className="w-full rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 focus:outline-none transition-all text-sm"
                                style={{
                                    background: 'rgba(28, 15, 5, 0.8)',
                                    border: '1px solid rgba(192, 88, 0, 0.4)',
                                    color: 'var(--color-cream)',
                                    fontFamily: 'var(--font-body)',
                                }}
                                onFocus={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.9)'}
                                onBlur={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.4)'}
                                placeholder="admin@abhivyaktifest.in"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-cream-muted)' }}>
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 focus:outline-none transition-all text-sm"
                                style={{
                                    background: 'rgba(28, 15, 5, 0.8)',
                                    border: '1px solid rgba(192, 88, 0, 0.4)',
                                    color: 'var(--color-cream)',
                                    fontFamily: 'var(--font-body)',
                                }}
                                onFocus={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.9)'}
                                onBlur={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.4)'}
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loginMutation.isPending}
                            className="w-full font-semibold py-2.5 sm:py-3 px-4 rounded-xl text-sm sm:text-base shadow-lg transform transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                            style={{
                                background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-primary))',
                                color: 'var(--color-cream)',
                                fontFamily: 'var(--font-body)',
                            }}
                        >
                            {loginMutation.isPending ? 'Authenticating...' : 'Sign In'}
                        </button>
                    </form>
                ) : (
                    <div className="flex flex-col items-center justify-center py-6">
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

                <div className="mt-6 text-center text-sm" style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                    {!adminMode ? (
                        <>
                            <Link to="/admin/login" className="underline mt-2 inline-block hover:opacity-80 transition-opacity" style={{ color: 'var(--color-primary)' }}>
                                Go to Admin Login
                            </Link>
                        </>
                    ) : (
                        <Link to="/login" className="underline" style={{ color: 'var(--color-primary)' }}>
                            ← Back to Student Login
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
