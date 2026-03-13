import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import api from '../utils/api';
import { useAuth } from '../store/useAuth';

export default function SignupPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const navigate = useNavigate();
    const setStudentLogin = useAuth(s => s.setStudentLogin);

    const signupMutation = useMutation({
        mutationFn: async (userData) => {
            const { data } = await api.post('/auth/signup', userData);
            return data;
        },
        onSuccess: (data) => {
            setStudentLogin(data.student, data.token);
            navigate('/');
        },
        onError: (error) => {
            setErrorMsg(error.response?.data?.error || 'Signup failed. Please try again.');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name || !email || !password || !confirmPassword) {
            setErrorMsg('Please fill all fields');
            return;
        }
        if (password !== confirmPassword) {
            setErrorMsg('Passwords do not match');
            return;
        }
        if (password.length < 6) {
            setErrorMsg('Password must be at least 6 characters');
            return;
        }
        setErrorMsg('');
        signupMutation.mutate({ name, email, password });
    };

    return (
        <div className="w-full flex justify-center items-center mini-h-[90vh]">
            <div className="glass-panel p-8 rounded-2xl w-full max-w-md animate-fade-in mx-4">
                <div className="text-center mb-8">
                    <h1 className="font-circus text-5xl text-gradient mb-2">Abhivyakti</h1>
                    <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-cream-muted)', fontSize: '0.95rem' }}>
                        Student Registration
                    </p>
                </div>

                {errorMsg && (
                    <div className="p-3 rounded-lg mb-6 text-sm" style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.5)', color: '#fca5a5' }}>
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                            Full Name
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full rounded-xl px-4 py-2 focus:outline-none transition-all"
                            style={{
                                background: 'rgba(28, 15, 5, 0.8)',
                                border: '1px solid rgba(192, 88, 0, 0.4)',
                                color: 'var(--color-cream)',
                                fontFamily: 'var(--font-body)',
                            }}
                            onFocus={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.9)'}
                            onBlur={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.4)'}
                            placeholder="John Doe"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl px-4 py-2 focus:outline-none transition-all"
                            style={{
                                background: 'rgba(28, 15, 5, 0.8)',
                                border: '1px solid rgba(192, 88, 0, 0.4)',
                                color: 'var(--color-cream)',
                                fontFamily: 'var(--font-body)',
                            }}
                            onFocus={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.9)'}
                            onBlur={e => e.target.style.border = '1px solid rgba(192, 88, 0, 0.4)'}
                            placeholder="bt24ece029@iiitn.ac.in"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl px-4 py-2 focus:outline-none transition-all"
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

                    <div>
                        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full rounded-xl px-4 py-2 focus:outline-none transition-all"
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
                        disabled={signupMutation.isPending}
                        className="w-full font-semibold py-3 px-4 mt-4 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                        style={{
                            background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-primary))',
                            color: 'var(--color-cream)',
                            fontFamily: 'var(--font-body)',
                        }}
                    >
                        {signupMutation.isPending ? 'Creating Account...' : 'Sign Up'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm" style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                    Already have an account?{' '}
                    <Link to="/login" className="underline inline-block" style={{ color: 'var(--color-primary)' }}>
                        Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
}
