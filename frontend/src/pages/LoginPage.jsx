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
                    <h1 className="text-4xl font-bold text-gradient mb-2">Abhivyakti</h1>
                    <p style={{ color: 'var(--color-cream-muted)' }}>
                        {adminMode ? 'Game Stalls Admin Login' : 'Student Login to Play'}
                    </p>
                </div>

                {errorMsg && (
                    <div className="bg-red-900/30 border border-red-500 text-red-200 p-3 rounded-lg mb-6 text-sm">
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
                            className="w-full rounded-xl px-4 py-3 focus:outline-none transition-colors"
                            style={{
                                background: 'rgba(28, 15, 5, 0.7)',
                                border: '1px solid rgba(192, 88, 0, 0.4)',
                                color: 'var(--color-cream)',
                            }}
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
                            className="w-full rounded-xl px-4 py-3 focus:outline-none transition-colors"
                            style={{
                                background: 'rgba(28, 15, 5, 0.7)',
                                border: '1px solid rgba(192, 88, 0, 0.4)',
                                color: 'var(--color-cream)',
                            }}
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loginMutation.isPending}
                        className="w-full font-bold py-3 px-4 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                        style={{ background: 'linear-gradient(135deg, #713600, #C05800)', color: 'var(--color-cream)' }}
                    >
                        {loginMutation.isPending ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>

                {!adminMode ? (
                    <p className="mt-6 text-center text-sm" style={{ color: 'var(--color-cream-muted)' }}>
                        Use your main Abhivyakti website account to login.
                        <br />
                        <Link to="/admin/login" className="underline mt-2 inline-block" style={{ color: 'var(--color-primary)' }}>
                            Go to Admin Login
                        </Link>
                    </p>
                ) : (
                    <p className="mt-6 text-center text-sm">
                        <Link to="/login" className="underline" style={{ color: 'var(--color-primary)' }}>Back to Student Login</Link>
                    </p>
                )}
            </div>
        </div>
    );
}
