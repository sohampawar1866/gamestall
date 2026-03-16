import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../store/useAuth';

const HOUSE_STYLES = [
    { bg: 'rgba(37,99,235,0.15)', border: 'rgba(96,165,250,0.4)', color: '#60a5fa', name: 'Phoenix' },
    { bg: 'rgba(185,28,28,0.15)', border: 'rgba(248,113,113,0.4)', color: '#f87171', name: 'Pegasus' },
    { bg: 'rgba(21,128,61,0.15)', border: 'rgba(74,222,128,0.4)', color: '#4ade80', name: 'Griffin' },
    { bg: 'rgba(161,98,7,0.15)', border: 'rgba(250,204,21,0.4)', color: '#facc15', name: 'Dragon' },
];

export default function HouseRankingsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { student, isAdmin } = useAuth();
    
    const houseIndex = parseInt(id, 10);
    const validHouse = !isNaN(houseIndex) && houseIndex >= 0 && houseIndex <= 3;

    useEffect(() => {
        if (!validHouse) {
            navigate('/', { replace: true });
        }
    }, [validHouse, navigate]);

    // Fetch house config to get names
    const { data: houseConfig } = useQuery({
        queryKey: ['house-config'],
        queryFn: async () => {
            const { data } = await api.get('/admin/house-config');
            return data;
        },
        staleTime: 60000,
    });

    // Fetch house rankings (Top 20)
    const { data: rankings, isLoading } = useQuery({
        queryKey: ['house-rankings', houseIndex],
        queryFn: async () => {
             // Use our new backend endpoint route: /api/stalls/house/:id/rankings
            const { data } = await api.get(`/stalls/house/${houseIndex}/rankings`);
            return data;
        },
        enabled: validHouse,
        refetchInterval: 15000,
    });

    const isMyHouse = student && !isAdmin && student.house === houseIndex;

    const { data: myData } = useQuery({
        queryKey: ['my-points'],
        queryFn: async () => {
            const { data } = await api.get('/payments/my-history');
            return data;
        },
        enabled: !!isMyHouse, 
    });

    if (!validHouse) return null;

    const houseInfo = houseConfig?.find(h => h.house_index === houseIndex);
    const fallbackStyle = HOUSE_STYLES[houseIndex % 4] || HOUSE_STYLES[0];
    const finalName = houseInfo?.name || fallbackStyle.name;
    const finalColor = fallbackStyle.color;

    const myContribution = myData?.total_points_contributed || 0;
    
    // Find my rank in the top 20
    const myRankIndex = rankings?.findIndex(r => r.student_ref_id === student?.id);
    const myRank = myRankIndex !== -1 && myRankIndex !== undefined ? myRankIndex + 1 : 'Unranked (Not in Top 20)';

    return (
        <div className="w-full min-h-screen flex flex-col pb-4">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-10">
                <button 
                    onClick={() => navigate(-1)} 
                    className="mb-4 sm:mb-8 flex items-center text-sm font-medium hover:opacity-80 transition-opacity"
                    style={{ color: 'var(--color-cream-muted)' }}
                >
                    &larr; Back to Dashboard
                </button>

                <div className="mb-6 sm:mb-8 text-center sm:text-left">
                    <h1 className="font-circus text-3xl sm:text-5xl md:text-6xl text-gradient mb-1 sm:mb-2">
                        Top 20 <span style={{ color: finalColor }}>{finalName}</span>
                    </h1>
                    <p style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                        Top contributors in the house.
                    </p>
                </div>

                {isMyHouse && (
                    <div className="mb-6 sm:mb-8 p-3 sm:p-6 rounded-2xl glass-panel relative overflow-hidden flex flex-row items-center justify-between shadow-lg"
                        style={{ background: fallbackStyle.bg, border: `1px solid ${fallbackStyle.border}` }}>
                        <div className="z-10 text-left">
                            <h2 className="text-lg sm:text-2xl font-bold mb-0.5 sm:mb-1" style={{ color: 'var(--color-cream)' }}>
                                Your Score
                            </h2>
                            <p className="text-xs sm:text-base font-semibold" style={{ color: finalColor }}>
                                Rank: {myRank}
                            </p>
                        </div>
                        <div className="z-10 text-right shrink-0">
                            <div className="text-3xl sm:text-5xl font-black font-circus drop-shadow-md" style={{ color: finalColor }}>
                                {myContribution} <span className="text-base sm:text-xl font-sans font-medium" style={{ color: 'var(--color-cream)' }}>pts</span>
                            </div>
                        </div>
                    </div>
                )}

                <div className="glass-panel p-4 sm:p-6 rounded-2xl">
                    {isLoading ? (
                        <div className="animate-pulse space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-16 rounded-xl bg-white/5"></div>
                            ))}
                        </div>
                    ) : rankings && rankings.length > 0 ? (
                        <div className="flex flex-col gap-3">
                            {rankings.map((studentRank, idx) => {
                                const rank = idx + 1;
                                const isMe = isMyHouse && studentRank.student_ref_id === student?.id;
                                
                                let rankColor = 'var(--color-cream-muted)';
                                if (rank === 1) rankColor = '#fbbf24'; // Gold
                                else if (rank === 2) rankColor = '#cbd5e1'; // Silver
                                else if (rank === 3) rankColor = '#d97706'; // Bronze
                                else if (isMe) rankColor = finalColor;

                                return (
                                    <div 
                                        key={studentRank.student_ref_id} 
                                        className={`flex items-center justify-between p-3 sm:p-4 rounded-xl transition-colors ${isMe ? 'bg-white/10' : 'bg-white/5 hover:bg-white/10'}`}
                                        style={isMe ? { border: `1px solid ${fallbackStyle.border}` } : { border: '1px solid transparent' }}
                                    >
                                        <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                                            <div className="font-circus text-xl sm:text-3xl w-6 sm:w-8 shrink-0 text-center" style={{ color: rankColor }}>
                                                {rank}
                                            </div>
                                            <div className="font-semibold text-sm sm:text-xl truncate" style={{ color: 'var(--color-cream)' }}>
                                                {studentRank.name}
                                            </div>
                                            {isMe && <span className="text-[9px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.5 rounded-full uppercase shrink-0" style={{ backgroundColor: fallbackStyle.bg, color: finalColor, border: `1px solid ${fallbackStyle.border}` }}>YOU</span>}
                                        </div>
                                        <div className="font-black text-lg sm:text-3xl text-right shrink-0 ml-2" style={{ color: finalColor }}>
                                            {(studentRank.total_points || 0).toLocaleString()}
                                            <span className="text-[10px] sm:text-sm font-normal ml-1" style={{ color: 'var(--color-cream-muted)' }}>pts</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12" style={{ color: 'var(--color-cream-muted)' }}>
                            No points recorded for this house yet.
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}
