import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HouseLeaderboard from '../components/HouseLeaderboard';
import StallList from '../components/StallList';
import { useAuth } from '../store/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import { useEffect } from 'react';

const HOUSE_STYLES = [
    { bg: 'rgba(37,99,235,0.15)', border: 'rgba(96,165,250,0.4)', accent: '#60a5fa' },
    { bg: 'rgba(185,28,28,0.15)', border: 'rgba(248,113,113,0.4)', accent: '#f87171' },
    { bg: 'rgba(21,128,61,0.15)', border: 'rgba(74,222,128,0.4)', accent: '#4ade80' },
    { bg: 'rgba(161,98,7,0.15)', border: 'rgba(250,204,21,0.4)', accent: '#facc15' },
];

export default function HomePage() {
    const { student, isAdmin } = useAuth();

    useEffect(() => {
        document.title = 'Abhivyakti: Game Stalls';
    }, []);

    const { data: houseConfig } = useQuery({
        queryKey: ['house-config'],
        queryFn: async () => {
            const { data } = await api.get('/admin/house-config');
            return data;
        },
        staleTime: 60000,
    });

    const { data: myData } = useQuery({
        queryKey: ['my-points'],
        queryFn: async () => {
            const { data } = await api.get('/payments/my-history');
            return data;
        },
        enabled: !!student && !isAdmin,
    });

    const queryClient = useQueryClient();

    // Silently auto-resolve any Pending transactions on Homepage
    useEffect(() => {
        if (!myData?.history) return;

        const syncPendingOrders = async () => {
            const pendingOrders = myData.history.filter(tx => tx.status === 'created');
            if (pendingOrders.length === 0) return;

            const results = await Promise.allSettled(
                pendingOrders.map(async (tx) => {
                    const { data } = await api.post(`/payments/sync-status/${tx.id}`);
                    return data.status;
                })
            );

            // If any transaction changed state, trigger a unified query refresh
            if (results.some(r => r.status === 'fulfilled' && r.value !== 'created')) {
                queryClient.invalidateQueries({ queryKey: ['my-points'] });
                queryClient.invalidateQueries({ queryKey: ['my-history'] });
            }
        };

        syncPendingOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [myData?.history]);

    const getHouseInfo = (idx) => {
        const config = houseConfig?.find(h => h.house_index === idx);
        return {
            name: config?.name || `House ${idx}`,
            color: config?.color || '#fff',
            ...HOUSE_STYLES[idx % 4],
        };
    };

    return (
        <div className="w-full min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pt-5 sm:pt-8">

                {/* ── Hero section ── */}
                <div className="mb-6 md:mb-10 relative">
                    <h1 className="font-circus text-xl sm:text-5xl md:text-6xl text-gradient leading-tight mb-2">
                        Game Stalls <span style={{ color: 'var(--color-cream)' }}>are Live!</span>
                    </h1>
                    <p className="text-xs sm:text-sm md:text-base max-w-lg" style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                        Play games at the stalls, earn points for your house, and climb the rankings.
                    </p>

                    {/* Quick stat strip (non-logged-in doesn't see personal data here) */}
                    {!student && (
                        <div className="mt-4 flex gap-3">
                            <div
                                className="text-xs px-3 py-1.5 rounded-lg font-medium"
                                style={{ background: 'rgba(192,88,0,0.12)', border: '1px solid rgba(192,88,0,0.3)', color: 'var(--color-cream-muted)' }}
                            >
                                Login to participate
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Identity Banner for Logged-In Students ── */}
                {student && !isAdmin && typeof student.house === 'number' && (() => {
                    const hi = getHouseInfo(student.house % 4);
                    const points = myData?.total_points_contributed || 0;
                    return (
                        <div
                            className="mb-6 md:mb-10 p-3 sm:p-5 rounded-xl md:rounded-2xl glass-panel relative overflow-hidden flex flex-row items-center justify-between gap-2 md:gap-6 animate-fade-in"
                            style={{ background: hi.bg, border: `1px solid ${hi.border}` }}
                        >
                            {/* Glow accent blob */}
                            <div
                                className="absolute -top-6 -left-6 w-24 h-24 rounded-full opacity-20 pointer-events-none"
                                style={{ background: hi.accent, filter: 'blur(28px)' }}
                            />

                            <div className="z-10 text-left">
                                <p className="text-[10px] sm:text-xs uppercase tracking-widest mb-0.5" style={{ color: hi.accent, opacity: 0.8 }}>
                                    Welcome back
                                </p>
                                <h2 className="text-sm sm:text-xl md:text-2xl font-bold tracking-wide" style={{ color: 'var(--color-cream)' }}>
                                    {(student.name || student.email || 'there').split(' ')[0]}! 👋
                                </h2>
                                <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--color-cream-muted)' }}>
                                    Representing <span className="font-circus text-sm sm:text-lg mx-0.5" style={{ color: hi.accent }}>{hi.name}</span> House
                                </p>
                            </div>

                            <div className="z-10 text-right shrink-0">
                                <div className="text-[10px] sm:text-xs tracking-widest uppercase mb-0.5" style={{ color: 'var(--color-cream-muted)' }}>
                                    Your Contribution
                                </div>
                                <div className="text-2xl sm:text-4xl md:text-5xl font-black font-circus drop-shadow-md" style={{ color: hi.accent }}>
                                    {points} <span className="text-sm sm:text-xl font-sans font-medium" style={{ color: 'var(--color-cream)' }}>pts</span>
                                </div>
                                {points > 0 && (
                                    <p className="text-[9px] sm:text-xs mt-0.5" style={{ color: hi.accent, opacity: 0.7 }}>
                                        Keep playing to earn more!
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })()}

                <HouseLeaderboard />
                <StallList latestTx={myData?.history?.find(tx => tx.status === 'paid' || tx.status === 'captured')} />
            </main>

            <Footer />
        </div>
    );
}
