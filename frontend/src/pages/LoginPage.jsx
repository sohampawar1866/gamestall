import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import api from '../utils/api';
import { useAuth } from '../store/useAuth';

export default function LoginPage({ adminMode = false }) {
    const [identifier, setIdentifier] = useState(''); // student_id or email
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
        if (!identifier || !password) {
            setErrorMsg('Please fill all fields');
            return;
        }
        setErrorMsg('');
        loginMutation.mutate({ identifier, password });
    };

    return (
        <div className="w-full flex justify-center items-center min-h-[80vh]">
            <div className="glass-panel p-8 rounded-2xl w-full max-w-md animate-fade-in mx-4">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gradient mb-2">Abhivyakti</h1>
                    <p className="text-gray-300">
                        {adminMode ? 'Game Stalls Admin Login' : 'Student Login to Play'}
                    </p>
                </div>

                {errorMsg && (
                    <div className="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded-lg mb-6 text-sm">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            {adminMode ? 'Email Address' : 'Student ID (BT ID / AB ID)'}
                        </label>
                        <input
                            type={adminMode ? "email" : "text"}
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value.toUpperCase())}
                            className="w-full bg-black/30 border border-purple-500/30 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                            placeholder={adminMode ? "admin@abhivyakti.in" : "BT22CSE001"}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-black/30 border border-purple-500/30 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loginMutation.isPending}
                        className="w-full bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-500 hover:to-orange-400 text-white font-bold py-3 px-4 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loginMutation.isPending ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>

                {!adminMode && (
                    <p className="mt-6 text-center text-sm text-gray-400">
                        Use your main Abhivyakti website account to login.
                    </p>
                )}
            </div>
        </div>
    );
}
