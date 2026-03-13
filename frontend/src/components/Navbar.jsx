import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/useAuth';
import api from '../utils/api';

export default function Navbar() {
    const { student, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try { await api.post('/auth/logout'); } catch (e) { console.error(e); }
        finally { logout(); navigate('/login'); }
    };

    return (
        <nav className="w-full glass-panel sticky top-0 z-50" style={{ borderBottom: '1px solid rgba(192,88,0,0.3)' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to={isAdmin ? '/admin' : '/'} className="flex items-center gap-2">
                        <span className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-cream)' }}>
                            Abhivyakti <span style={{ color: 'var(--color-primary)' }}>Games</span>
                        </span>
                    </Link>

                    <div className="flex items-center gap-4">
                        {student && (
                            <div className="flex items-center gap-4">
                                <div className="text-sm text-right hidden sm:block">
                                    <p className="font-medium" style={{ color: 'var(--color-cream)' }}>{student.name || student.email}</p>
                                    {!isAdmin && <p className="text-xs" style={{ color: 'var(--color-primary)' }}>{student.student_id}</p>}
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                    style={{
                                        background: 'rgba(28,15,5,0.6)',
                                        border: '1px solid rgba(192,88,0,0.4)',
                                        color: 'var(--color-cream-muted)',
                                    }}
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
