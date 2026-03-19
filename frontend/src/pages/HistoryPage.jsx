import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const STATUS_COLORS = {
    captured: { bg: 'rgba(34,197,94,0.15)', color: '#4ade80', label: 'Paid' },
    paid: { bg: 'rgba(34,197,94,0.15)', color: '#4ade80', label: 'Paid' },
    failed: { bg: 'rgba(239,68,68,0.15)', color: '#f87171', label: 'Failed' },
    created: { bg: 'rgba(234,179,8,0.15)', color: '#facc15', label: 'Pending' },
    default: { bg: 'rgba(255,255,255,0.1)', color: '#ccc', label: 'Unknown' },
};

export default function HistoryPage() {
    useEffect(() => {
        document.title = 'Abhivyakti: Transaction History';
    }, []);

    const { data: historyData, isLoading, error } = useQuery({
        queryKey: ['my-history'],
        queryFn: async () => {
            const { data } = await api.get('/payments/my-history');
            return data;
        },
    });

    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [openingReceiptId, setOpeningReceiptId] = useState(null);

    const handleOpenReceipt = async (tx) => {
        if (tx.status !== 'paid' && tx.status !== 'captured') return;
        setOpeningReceiptId(tx.id);
        try {
            const { data } = await api.get(`/payments/receipt/${tx.id}`);
            navigate('/receipt', { state: { receipt: data } });
        } catch (err) {
            console.error('Failed to load receipt:', err);
            alert('Could not load receipt at this time.');
            setOpeningReceiptId(null);
        }
    };

    // Silently auto-resolve any Pending transactions
    useEffect(() => {
        if (!historyData?.history) return;

        const syncPendingOrders = async () => {
            const pendingOrders = historyData.history.filter(tx => tx.status === 'created');
            if (pendingOrders.length === 0) return;

            const results = await Promise.allSettled(
                pendingOrders.map(async (tx) => {
                    const { data } = await api.post(`/payments/sync-status/${tx.id}`);
                    return data.status;
                })
            );

            // If any transaction changed state, trigger a single unified query refresh
            if (results.some(r => r.status === 'fulfilled' && r.value !== 'created')) {
                queryClient.invalidateQueries({ queryKey: ['my-history'] });
            }
        };

        syncPendingOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [historyData?.history]);

    return (
        <div className="min-h-screen pb-20">
            <Navbar />

            <main className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 mt-4 sm:mt-6 md:mt-12 animate-fade-in">
                <div className="flex flex-col gap-1.5 sm:gap-2 sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 md:mb-8 pb-3 sm:pb-4" style={{ borderBottom: '1px solid rgba(192,88,0,0.3)' }}>
                    <div>
                        <h1 className="font-circus text-xl sm:text-2xl md:text-4xl text-gradient">Transaction History</h1>
                        <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--color-cream-muted)' }}>View your past game stall payments.</p>
                    </div>
                    <Link to="/" className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-bold transition-all shadow-md hover:-translate-y-0.5 self-start sm:self-auto"
                        style={{ background: 'rgba(192,88,0,0.15)', color: 'var(--color-primary)', border: '1px solid rgba(192,88,0,0.3)' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(192,88,0,0.25)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(192,88,0,0.15)'; e.currentTarget.style.color = 'var(--color-primary)'; }}>
                        ← Back to Home
                    </Link>
                </div>

                {/* Total Points Banner */}
                {!isLoading && historyData && (
                    <div className="mb-4 sm:mb-6 p-3 sm:p-5 rounded-xl sm:rounded-2xl flex items-center justify-between glass-panel"
                        style={{ border: '1px solid rgba(192,88,0,0.35)', background: 'rgba(113,54,0,0.15)' }}>
                        <div>
                            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--color-cream-muted)' }}>Total House Points</p>
                            <p className="font-circus text-2xl sm:text-4xl mt-0.5 text-gradient">{historyData.total_points_contributed ?? 0} pts</p>
                        </div>
                        <span className="text-2xl sm:text-4xl">🏆</span>
                    </div>
                )}

                {isLoading && (
                    <div className="flex flex-col gap-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 glass-panel rounded-2xl w-full animate-pulse" style={{ background: 'rgba(28,15,5,0.4)' }}></div>
                        ))}
                    </div>
                )}

                {error && (
                    <div className="p-6 rounded-2xl text-center glass-panel" style={{ border: '1px solid rgba(239,68,68,0.4)' }}>
                        <p style={{ color: '#f87171' }}>Failed to load history. Please try again later.</p>
                    </div>
                )}

                {!isLoading && !error && historyData?.history?.length === 0 && (
                    <div className="p-10 text-center glass-panel rounded-3xl" style={{ border: '1px solid rgba(192,88,0,0.2)' }}>
                        <div className="text-4xl mb-4">🎫</div>
                        <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-cream)' }}>No Transactions Yet</h3>
                        <p className="mb-6" style={{ color: 'var(--color-cream-muted)' }}>You haven't purchased any game stall tickets.</p>
                        <Link to="/" className="inline-block font-bold py-3 px-8 rounded-xl transition-all active:scale-95" style={{ background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-primary))', color: 'var(--color-cream)' }}>
                            Explore Stalls
                        </Link>
                    </div>
                )}

                {!isLoading && historyData?.history?.length > 0 && (
                    <div className="space-y-4">
                        {historyData.history.map((tx) => {
                            const statusStyle = STATUS_COLORS[tx.status?.toLowerCase()] || STATUS_COLORS.default;
                            const isClickable = tx.status === 'paid' || tx.status === 'captured';

                            return (
                                <div
                                    key={tx.id}
                                    onClick={() => isClickable && handleOpenReceipt(tx)}
                                    className={`glass-panel p-4 sm:p-6 rounded-xl md:rounded-2xl flex flex-col gap-3 transition-all duration-300 ${isClickable ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg hover:border-orange-500/50' : 'opacity-80'}`}
                                    style={{ border: '1px solid rgba(192,88,0,0.25)' }}
                                >
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-base md:text-lg" style={{ color: 'var(--color-cream)' }}>{tx.game_name || 'Deleted Game'}</h3>
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide" style={{ background: statusStyle.bg, color: statusStyle.color }}>
                                                    {statusStyle.label}
                                                </span>
                                            </div>
                                            {isClickable && (
                                                <span className="text-xs font-medium px-2 py-1 rounded bg-black/30" style={{ color: 'var(--color-primary)' }}>
                                                    {openingReceiptId === tx.id ? 'Loading...' : '📄 View Receipt'}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs sm:text-sm font-medium mb-1" style={{ color: 'var(--color-primary)' }}>
                                            {tx.stall_name || 'Unknown Stall'} • <span style={{ color: 'var(--color-cream-muted)' }}>{tx.tier_name || 'Unknown Tier'}</span>
                                        </p>
                                        <p className="text-xs font-mono" style={{ color: 'rgba(253,251,212,0.4)' }}>
                                            ID: {tx.id.split('-')[0]}... • {new Date(tx.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between sm:flex-col sm:items-end border-t sm:border-t-0 sm:border-l pt-3 sm:pt-0 sm:pl-4 md:sm:pl-6" style={{ borderColor: 'rgba(192,88,0,0.15)' }}>
                                        <p className="text-xs uppercase tracking-wider sm:mb-1" style={{ color: 'var(--color-cream-muted)' }}>Amount</p>
                                        <p className="text-lg sm:text-xl md:text-2xl font-black" style={{ color: 'var(--color-cream)' }}>
                                            ₹{(tx.amount_paise / 100).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
