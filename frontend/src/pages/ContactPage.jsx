import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

export default function ContactPage() {
    useEffect(() => {
        document.title = 'Contact Us | Abhivyakti Games';
    }, []);

    return (
        <div className="w-full min-h-screen flex flex-col">
            {/* Simple top bar */}
            <nav className="w-full glass-panel sticky top-0 z-50" style={{ borderBottom: '1px solid rgba(192,88,0,0.3)' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/" className="font-circus text-base sm:text-xl" style={{ color: 'var(--color-cream)' }}>
                        Abhivyakti <span style={{ color: 'var(--color-primary)' }}>Games</span>
                    </Link>
                    <Link to="/" className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-bold transition-all shadow-md hover:-translate-y-0.5"
                        style={{ background: 'rgba(192,88,0,0.15)', color: 'var(--color-primary)', border: '1px solid rgba(192,88,0,0.3)' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(192,88,0,0.25)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(192,88,0,0.15)'; e.currentTarget.style.color = 'var(--color-primary)'; }}>
                        ← Back to Home
                    </Link>
                </div>
            </nav>

            <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-16">
                <h1 className="font-circus text-3xl sm:text-4xl text-gradient mb-2">Contact Us</h1>
                <p className="text-sm mb-10" style={{ color: 'var(--color-cream-muted)' }}>
                    We're happy to help! Reach out via any of the channels below.
                </p>

                <div className="space-y-4">
                    {[
                        {
                            title: 'Phone',
                            value: '+91 80871 67841',
                            href: 'tel:+918087167841',
                        },
                        {
                            title: 'Email',
                            value: 'ts@iiitn.ac.in',
                            href: 'mailto:ts@iiitn.ac.in',
                        },
                        {
                            title: 'Website',
                            value: 'abhivyaktifest.in',
                            href: 'https://abhivyaktifest.in',
                        },
                        {
                            title: 'Operated by',
                            value: 'Abhivyakti Team 2026, IIITN',
                            href: null,
                        },
                    ].map(({ title, value, href }) => (
                        <div
                            key={title}
                            className="glass-panel rounded-xl p-4 sm:p-5 flex items-center gap-4"
                        >
                            <div>
                                <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: 'var(--color-cream-muted)' }}>{title}</p>
                                {href ? (
                                    <a href={href} target="_blank" rel="noopener noreferrer"
                                        className="text-sm font-semibold hover:underline transition-colors"
                                        style={{ color: 'var(--color-primary)' }}
                                    >
                                        {value}
                                    </a>
                                ) : (
                                    <p className="text-sm font-semibold" style={{ color: 'var(--color-cream)' }}>{value}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-10 p-4 sm:p-5 rounded-xl" style={{ background: 'rgba(192,88,0,0.08)', border: '1px solid rgba(192,88,0,0.25)' }}>
                    <p className="text-xs sm:text-sm" style={{ color: 'var(--color-cream-muted)' }}>
                        For payment-related issues or disputes, please email us with your <strong style={{ color: 'var(--color-cream)' }}>Transaction ID</strong> (shown on your receipt) and we will respond within 2 business days.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
}
