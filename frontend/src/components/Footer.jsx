import { Link } from 'react-router-dom';

export default function Footer() {
    const links = [
        { to: '/contact', label: 'Contact' },
        { to: '/privacy-policy', label: 'Privacy' },
        { to: '/terms', label: 'Terms' },
        { to: '/refund-policy', label: 'Refund' },
        { to: '/developer', label: 'Developer' },
    ];

    return (
        <footer
            className="w-full mt-auto mt-8"
            style={{
                borderTop: '1px solid rgba(192,88,0,0.15)',
                background: 'rgba(28,15,5,0.7)',
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5">

                {/* Links row — compact on mobile */}
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mb-2">
                    {links.map(({ to, label }) => (
                        <Link
                            key={to}
                            to={to}
                            className="text-[10px] sm:text-xs transition-colors hover:underline"
                            style={{ color: 'var(--color-cream-muted)' }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-cream-muted)'}
                        >
                            {label}
                        </Link>
                    ))}
                </div>

                {/* Bottom caption — one line, very subtle */}
                <p className="text-[9px] sm:text-[10px] text-center" style={{ color: 'rgba(201,197,160,0.35)' }}>
                    © {new Date().getFullYear()} Abhivyakti Cultural Fest · games.abhivyaktifest.in · Payments via Razorpay
                </p>
                <p className="text-[9px] sm:text-[10px] text-center mt-1" style={{ color: 'rgba(201,197,160,0.35)' }}>
                    Developed by{' '}
                    <a
                        href="https://www.shaniai.tech"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold hover:underline transition-colors"
                        style={{ color: 'var(--color-primary)' }}
                    >
                        Soham Pawar
                    </a>
                </p>
            </div>
        </footer>
    );
}
