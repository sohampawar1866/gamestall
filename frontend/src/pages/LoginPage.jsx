import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import api from '../utils/api';
import { useAuth } from '../store/useAuth';

export default function LoginPage({ adminMode = false }) {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const navigate = useNavigate();
    const setStudentLogin = useAuth(s => s.setStudentLogin);
    const setAdminLogin = useAuth(s => s.setAdminLogin);

    const loginMutation = useMutation({
        mutationFn: async (credentials) => {
            const endpoint = adminMode ? '/auth/admin/login' : '/auth/login';
            const payload = adminMode
                ? { email: credentials.identifier, password: credentials.password }
                : { student_id: credentials.identifier, password: credentials.password };
            const { data } = await api.post(endpoint, payload);
            return data;
        },
        onSuccess: (data) => {
            if (adminMode) {
                setAdminLogin(data.admin, data.token);
                navigate('/admin');
            } else {
                setStudentLogin(data.student, data.token);
                navigate('/');
            }
        },
        onError: (error) => {
            setErrorMsg(error.response?.data?.error || 'Login failed. Please check credentials.');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!identifier || !password) { setErrorMsg('Please fill all fields'); return; }
        setErrorMsg('');
        loginMutation.mutate({ identifier, password });
    };

    return (
        <div className="w-full flex justify-center items-center min-h-[90vh]">
            <div className="glass-panel p-8 rounded-2xl w-full max-w-md animate-fade-in mx-4">
                <div className="text-center mb-8">
                    {/* Circus-style brand heading */}
                    <h1 className="font-circus text-5xl text-gradient mb-2">Abhivyakti</h1>
                    {/* Formal subtitle */}
                    <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-cream-muted)', fontSize: '0.95rem' }}>
                        {adminMode ? 'Game Stalls Admin Login' : 'Student Login to Play'}
                    </p>
                </div>

                {errorMsg && (
                    <div className="p-3 rounded-lg mb-6 text-sm" style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.5)', color: '#fca5a5' }}>
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-cream-muted)' }}>
                            {adminMode ? 'Email Address' : 'Student ID (BT ID / AB ID)'}
                        </label>
                        <input
                            type={adminMode ? "email" : "text"}
                            value={identifier}
                            onChange={(e) => setIdentifier(adminMode ? e.target.value : e.target.value.toUpperCase())}
                            className="w-full rounded-xl px-4 py-3 focus:outline-none transition-all"
                            style={{
                                background: 'rgba(28, 15, 5, 0.8)',
                                border: '1px solid rgba(192, 88, 0, 0.4)',
                                color: 'var(--color-cream)',
                                fontFamily: 'var(--font-body)',
                            }}
                            onFocus={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.9)'}
                            onBlur={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.4)'}
                            placeholder={adminMode ? "admin@abhivyaktifest.in" : "BT22CSE001"}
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
                            className="w-full rounded-xl px-4 py-3 focus:outline-none transition-all"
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
                        className="w-full font-semibold py-3 px-4 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                        style={{
                            background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-primary))',
                            color: 'var(--color-cream)',
                            fontFamily: 'var(--font-body)',
                        }}
                    >
                        {loginMutation.isPending ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm" style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                    {!adminMode ? (
                        <>
                            Don't have an account?{' '}
                            <Link to="/signup" className="underline inline-block" style={{ color: 'var(--color-primary)' }}>
                                Sign Up
                            </Link>
                            <br />
                            <Link to="/admin/login" className="underline mt-2 inline-block" style={{ color: 'var(--color-primary)' }}>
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
