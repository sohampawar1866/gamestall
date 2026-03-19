import { useLocation, Link, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from '../components/Navbar';

export default function ReceiptPage() {
    const location = useLocation();
    const receipt = location.state?.receipt;
    const shortId = receipt?.transaction_id ? receipt.transaction_id.slice(-6).toUpperCase() : 'N/A';

    useEffect(() => {
        document.title = 'Abhivyakti: Payment Receipt';
    }, []);

    if (!receipt) return <Navigate to="/" replace />;

    return (
        <div className="min-h-screen pb-20">
            <Navbar />

            <main className="max-w-3xl mx-auto px-3 sm:px-6 lg:px-8 mt-4 sm:mt-6 md:mt-12">
                <div className="glass-panel p-4 sm:p-8 md:p-12 rounded-2xl md:rounded-3xl text-center relative overflow-hidden" style={{ border: '1px solid rgba(80,160,0,0.3)' }}>

                    {/* Glow blob */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 rounded-full pointer-events-none" style={{ background: 'rgba(80,160,0,0.12)', filter: 'blur(80px)' }}></div>

                    {/* Success icon */}
                    <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-lg relative z-10" style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)' }}>
                        <svg className="w-7 h-7 sm:w-10 sm:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>

                    <h1 className="font-circus text-xl sm:text-2xl md:text-4xl font-black mb-1 sm:mb-2 relative z-10" style={{ color: 'var(--color-cream)' }}>Payment Successful!</h1>
                    <p className="text-xs sm:text-sm md:text-base font-medium mb-4 sm:mb-8 md:mb-10 relative z-10" style={{ color: '#4ade80' }}>Your transaction has been confirmed.</p>

                    <div className="rounded-xl md:rounded-2xl p-3 sm:p-6 md:p-8 text-left max-w-md mx-auto relative z-10" style={{ background: 'rgba(28,15,5,0.7)' }}>
                        <h3 className="text-xs font-bold uppercase tracking-wider mb-3 sm:mb-6 pb-2" style={{ color: 'var(--color-cream-muted)', borderBottom: '1px solid rgba(192,88,0,0.3)' }}>
                            Transaction Details
                        </h3>

                        {/* Large Short ID for quick cross-referencing */}
                        <div className="text-center mb-6 px-4 py-3 rounded-xl border border-dashed" style={{ borderColor: 'rgba(56,189,248,0.4)', background: 'rgba(56,189,248,0.05)' }}>
                            <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: '#38bdf8' }}>Ticket Code</div>
                            <div className="font-mono text-3xl sm:text-4xl tracking-widest font-black" style={{ color: 'var(--color-cream)' }}>{shortId}</div>
                        </div>

                        <div className="space-y-2.5 sm:space-y-4 text-xs sm:text-sm">
                            <div className="flex justify-between items-center gap-4">
                                <span style={{ color: 'var(--color-cream-muted)' }} className="shrink-0">Transaction ID</span>
                                <span className="font-mono text-xs break-all text-right" style={{ color: 'var(--color-cream)' }}>
                                    {receipt.transaction_id}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span style={{ color: 'var(--color-cream-muted)' }}>Game</span>
                                <span className="text-right font-semibold" style={{ color: 'var(--color-cream)' }}>
                                    {receipt.game_name}<br />
                                    <span className="text-xs font-normal" style={{ color: 'var(--color-cream-muted)' }}>{receipt.stall_name}</span>
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span style={{ color: 'var(--color-cream-muted)' }}>Tier Selected</span>
                                <span className="font-medium px-2 py-1 rounded" style={{ color: 'var(--color-primary)', background: 'rgba(192,88,0,0.2)' }}>
                                    {receipt.tier_name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span style={{ color: 'var(--color-cream-muted)' }}>Tries Granted</span>
                                <span className="font-bold" style={{ color: 'var(--color-cream)' }}>{receipt.tries}</span>
                            </div>
                            <hr style={{ borderColor: 'rgba(192,88,0,0.25)', margin: '16px 0' }} />
                            <div className="flex justify-between items-center">
                                <span style={{ color: 'var(--color-cream-muted)' }}>Amount Paid</span>
                                <span className="text-xl sm:text-2xl font-black" style={{ color: 'var(--color-cream)' }}>{receipt.amount_paid}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 sm:mt-8 mb-5 sm:mb-10 relative z-10">
                        <div className="inline-block px-4 py-3 sm:px-6 sm:py-4 rounded-2xl" style={{ background: 'rgba(192,88,0,0.15)', border: '1px solid rgba(192,88,0,0.35)' }}>
                            <p className="text-sm mb-1" style={{ color: 'var(--color-cream-muted)' }}>You just earned</p>
                            <p className="text-lg sm:text-2xl font-black text-gradient">
                                {receipt.house_points_awarded} House Points! 🏆
                            </p>
                        </div>
                    </div>

                    <p className="text-sm mb-8 relative z-10" style={{ color: 'var(--color-cream-muted)' }}>
                        Show this screen to the stall owner to play.
                    </p>

                    <Link
                        to="/"
                        className="inline-block font-bold py-2.5 px-6 sm:py-3 sm:px-8 text-sm sm:text-base rounded-xl transition-colors shadow-lg relative z-10"
                        style={{ background: 'var(--color-cream)', color: 'var(--color-bg-dark)' }}
                    >
                        Back to Home
                    </Link>
                </div>
            </main>
        </div>
    );
}
