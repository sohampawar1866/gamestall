import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/useAuth';

export default function Navbar() {
    const { student, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        logout();
        navigate(isAdmin ? '/admin/login' : '/login');
    };

    return (
        <nav className="w-full glass-panel sticky top-0 z-50" style={{ borderBottom: '1px solid rgba(192,88,0,0.3)' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Brand - logo + circus font for the name */}
                    <Link to={isAdmin ? '/admin' : '/'} className="flex items-center gap-2">
                        <img
                            src="/logo.png"
                            alt="Abhivyakti Games Logo"
                            style={{ height: '36px', width: '36px', objectFit: 'contain' }}
                        />
                        <span className="font-circus text-base sm:text-xl tracking-wide" style={{ color: 'var(--color-cream)' }}>
                            Abhivyakti <span style={{ color: 'var(--color-primary)' }}>Games</span>
                        </span>
                    </Link>

                    {/* User info + logout - Poppins (inherited) */}
                    {student && (
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-right hidden sm:block">
                                <p className="font-semibold" style={{ color: 'var(--color-cream)' }}>
                                    {student.name || student.email}
                                </p>
                                {!isAdmin && (
                                    <p className="text-xs font-medium" style={{ color: 'var(--color-primary)' }}>
                                        {student.student_id}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-1 sm:gap-2">
                                {!isAdmin && (
                                    <button
                                        onClick={() => navigate('/history')}
                                        className="px-2 py-1 sm:px-4 sm:py-2 rounded-lg text-[11px] sm:text-sm font-medium transition-colors whitespace-nowrap"
                                        style={{
                                            background: 'rgba(192,88,0,0.15)',
                                            border: '1px solid rgba(192,88,0,0.4)',
                                            color: 'var(--color-primary)',
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(192,88,0,0.3)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-primary)'; e.currentTarget.style.background = 'rgba(192,88,0,0.15)'; }}
                                    >
                                        My History
                                    </button>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="px-2 py-1 sm:px-4 sm:py-2 rounded-lg text-[11px] sm:text-sm font-medium transition-colors whitespace-nowrap"
                                    style={{
                                        background: 'rgba(28,15,5,0.6)',
                                        border: '1px solid rgba(192,88,0,0.4)',
                                        color: 'var(--color-cream-muted)',
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-cream)'; e.currentTarget.style.borderColor = 'rgba(192,88,0,0.8)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-cream-muted)'; e.currentTarget.style.borderColor = 'rgba(192,88,0,0.4)'; }}
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {/* Developer credit sub-bar */}
            <div
                className="border-t text-center py-0.5"
                style={{ borderColor: 'rgba(192,88,0,0.15)' }}
            >
                <p className="text-[9px] sm:text-[10px] tracking-wide" style={{ color: 'rgba(201,197,160,0.5)' }}>
                    Developed by{' '}
                    <a
                        href="https://www.shaniai.tech"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold transition-colors hover:underline"
                        style={{ color: 'var(--color-primary)' }}
                    >
                        Soham Pawar
                    </a>
                </p>
            </div>
        </nav>
    );
}
