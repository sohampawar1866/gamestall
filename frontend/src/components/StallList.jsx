import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function StallList({ latestTx }) {
    const navigate = useNavigate();
    const [openingReceiptId, setOpeningReceiptId] = useState(null);
    const { data: stalls, isLoading, error } = useQuery({
        queryKey: ['stalls'],
        queryFn: async () => {
            const { data } = await api.get('/stalls');
            return data;
        },
        staleTime: 30000,
    });

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse h-64 glass-panel rounded-2xl animate-shimmer"></div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 glass-panel rounded-xl" style={{ color: '#fca5a5', border: '1px solid rgba(220,38,38,0.4)' }}>
                Failed to load stalls.
            </div>
        );
    }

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

    const STATUS_LABELS = {
        paid: 'Success',
        captured: 'Success',
        created: 'Pending',
        failed: 'Failed'
    };

    return (
        <div className="mb-10">
            {/* Circus-style section heading */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-2 sm:gap-4">
                <h2 className="font-circus text-xl sm:text-3xl text-gradient">🎪 Active Game Stalls</h2>
                {latestTx && (
                    <button onClick={() => navigate('/history')} className="text-xs sm:text-sm font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg transition-all shadow-md hover:-translate-y-0.5 w-max"
                        style={{ background: 'rgba(192,88,0,0.15)', color: 'var(--color-primary)', border: '1px solid rgba(192,88,0,0.3)' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(192,88,0,0.25)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(192,88,0,0.15)'; e.currentTarget.style.color = 'var(--color-primary)'; }}>
                        View Full History ➔
                    </button>
                )}
            </div>

            {/* Latest Ticket Widget */}
            {latestTx && (() => {
                const displayStatus = STATUS_LABELS[latestTx.status?.toLowerCase()] || latestTx.status;
                const isPaid = latestTx.status === 'paid' || latestTx.status === 'captured';

                return (
                    <div className="mb-8">
                        <p className="text-[10px] sm:text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--color-cream-muted)' }}>Your Latest Ticket</p>
                        <div 
                            onClick={() => isPaid && handleOpenReceipt(latestTx)}
                            className={`glass-panel p-4 sm:p-5 rounded-xl flex justify-between items-center transition-all ${isPaid ? 'cursor-pointer hover:-translate-y-1' : ''}`}
                            style={{ border: '2px dashed rgba(192,88,0,0.4)', background: 'rgba(192,88,0,0.05)' }}
                        >
                            <div className="flex-1 pr-2">
                                <h3 className="font-bold text-sm sm:text-base md:text-lg mb-0.5 line-clamp-1" style={{ color: 'var(--color-cream)' }}>{latestTx.game_name || 'Deleted Game'}</h3>
                                <p className="text-xs font-medium line-clamp-1" style={{ color: 'var(--color-primary)' }}>{latestTx.stall_name || 'Unknown Stall'} • <span style={{ color: 'var(--color-cream-muted)' }}>{latestTx.tier_name}</span></p>
                                <p className="text-[10px] font-mono mt-1.5" style={{ color: 'rgba(253,251,212,0.4)' }}>{new Date(latestTx.created_at).toLocaleString()}</p>
                            </div>
                            <div className="text-right flex flex-col items-end shrink-0">
                                <div className="text-xl sm:text-2xl font-black" style={{ color: 'var(--color-cream)' }}>₹{(latestTx.amount_paise / 100).toFixed(2)}</div>
                                <div className="text-[10px] sm:text-xs mt-1.5 font-bold px-2.5 py-1 rounded-full whitespace-nowrap" style={{ background: isPaid ? 'rgba(74,222,128,0.15)' : 'rgba(250,204,21,0.15)', color: isPaid ? '#4ade80' : '#facc15' }}>
                                    {openingReceiptId === latestTx.id ? 'Loading...' : isPaid ? '📄 View Receipt' : displayStatus}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {stalls?.length === 0 ? (
                <div className="text-center py-10 glass-panel rounded-2xl" style={{ color: 'var(--color-cream-muted)' }}>
                    No active stalls available at the moment.
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                    {stalls?.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(stall => (
                        <Link
                            to={`/stall/${stall.id}`}
                            key={stall.id}
                            className="group glass-panel rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 block"
                            style={{ border: '1px solid rgba(192,88,0,0.2)' }}
                            onMouseEnter={e => e.currentTarget.style.border = '1px solid rgba(192,88,0,0.65)'}
                            onMouseLeave={e => e.currentTarget.style.border = '1px solid rgba(192,88,0,0.2)'}
                        >
                            <div className="w-full h-16 sm:h-28 md:h-32 flex items-center justify-center text-2xl sm:text-4xl md:text-5xl"
                                style={{ background: 'rgba(113,54,0,0.3)' }}>
                                🎪
                            </div>

                            <div className="p-2.5 sm:p-4 md:p-5">
                                <h3 className="font-circus text-sm sm:text-xl mb-1 sm:mb-2 leading-tight transition-colors" style={{ color: 'var(--color-cream)' }}>
                                    {stall.name}
                                </h3>
                                <p className="text-[10px] sm:text-sm line-clamp-2 mb-2 sm:mb-4" style={{ color: 'var(--color-cream-muted)' }}>
                                    {stall.description || "Come play and win house points!"}
                                </p>
                                <div className="flex justify-between items-center text-[10px] sm:text-xs font-medium">
                                    <span style={{ color: 'var(--color-cream-muted)' }}>
                                        {stall.games?.length || 0} games
                                    </span>
                                    <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md" style={{ background: 'rgba(192,88,0,0.2)', color: 'var(--color-primary)' }}>
                                        View →
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
