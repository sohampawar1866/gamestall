import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

export default function DeveloperPage() {
    useEffect(() => {
        document.title = 'Developer | Abhivyakti Games';
    }, []);

    return (
        <div className="w-full min-h-screen flex flex-col">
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

            <main className="flex-1 max-w-xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-20 flex flex-col items-center text-center">
                {/* Avatar circle */}
                <div
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mb-5 flex items-center justify-center text-4xl sm:text-5xl font-circus"
                    style={{
                        background: 'linear-gradient(135deg, rgba(192,88,0,0.25), rgba(113,54,0,0.4))',
                        border: '2px solid rgba(192,88,0,0.5)',
                    }}
                >
                    SP
                </div>

                <p className="text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                    Built &amp; Designed by
                </p>
                <h1 className="font-circus text-3xl sm:text-4xl text-gradient mb-1">Soham Pawar</h1>
                <a
                    href="https://www.shaniai.tech"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm sm:text-base font-medium mb-6 transition-all hover:opacity-80"
                    style={{ color: 'var(--color-primary)' }}
                >
                    shaniai.tech ↗
                </a>

                <div className="flex flex-col sm:flex-row justify-center gap-4 w-full sm:w-auto mb-8">
                    <a
                        href="https://www.shaniai.tech"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto text-center px-8 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
                        style={{
                            background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-primary))',
                            color: 'var(--color-cream)',
                        }}
                    >
                        Visit Portfolio ↗
                    </a>
                    <a
                        href="https://www.linkedin.com/in/sohampawar1866/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto text-center px-8 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
                        style={{
                            border: '1px solid var(--color-primary)',
                            color: 'var(--color-primary)',
                        }}
                    >
                        Visit LinkedIn ↗
                    </a>
                </div>

                <div
                    className="w-full glass-panel rounded-xl sm:rounded-2xl p-5 sm:p-6 text-left mb-6"
                    style={{ border: '1px solid rgba(192,88,0,0.25)' }}
                >
                    <h2 className="font-circus text-lg sm:text-xl mb-3" style={{ color: 'var(--color-cream)' }}>About Me</h2>
                    <div className="text-sm leading-relaxed space-y-3" style={{ color: 'var(--color-cream-muted)' }}>
                        <p>
                            Sophomore at IIIT Nagpur. Full-stack developer focused on MERN, Python, FastAPI, and systems that don't embarrass you in production. I care more about clean architecture than clever code, and more about shipping than theorizing.
                        </p>
                        <p>
                            Co-leading CRISPR Club, where the goal is simple: turn ideas into working products, not slide decks. I've built across web, AI tooling, and touched some blockchain where it actually made sense.
                        </p>
                        <p>
                            Currently digging into AI-powered developer tools and scalable backends.
                        </p>
                        <p>
                            If you're building something real and need someone who thinks fast, writes clean code, and figures things out independently, let's connect.
                        </p>
                    </div>
                </div>

                <div
                    className="w-full glass-panel rounded-xl sm:rounded-2xl p-5 sm:p-6 text-left mb-6"
                    style={{ border: '1px solid rgba(192,88,0,0.25)' }}
                >
                    <h2 className="font-circus text-lg sm:text-xl mb-3" style={{ color: 'var(--color-cream)' }}>About This Project</h2>
                    <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-cream-muted)' }}>
                        <strong style={{ color: 'var(--color-cream)' }}>Abhivyakti Games</strong> is a full-stack web application built for Abhivyakti Cultural Fest to manage game stall payments, live house leaderboards, and student participation tracking.
                    </p>
                    <p className="text-sm leading-relaxed font-medium" style={{ color: 'var(--color-primary)' }}>
                        If anyone is interested in working on similar projects, feel free to contact me!
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
}
