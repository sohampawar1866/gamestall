import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/useAuth';
import api from '../utils/api';

export default function Navbar() {
    const { student, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (e) {
            console.error(e);
        } finally {
            logout();
            navigate('/login');
        }
    };

    return (
        <nav className="w-full glass-panel sticky top-0 z-50 border-b border-purple-500/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex-shrink-0">
                        <Link to={isAdmin ? '/admin' : '/'} className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-white tracking-tight">
                                Abhivyakti <span className="text-orange-500">Games</span>
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center gap-4">
                        {student && (
                            <div className="flex items-center gap-4">
                                <div className="text-sm text-right hidden sm:block">
                                    <p className="text-gray-200 font-medium">{student.name || student.email}</p>
                                    {!isAdmin && <p className="text-purple-400 text-xs">{student.student_id}</p>}
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="bg-black/40 border border-purple-500/40 text-gray-300 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
