import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';

const HOUSE_STYLES = [
    { bg: 'rgba(37,99,235,0.2)', border: 'rgba(96,165,250,0.45)' },
    { bg: 'rgba(185,28,28,0.2)', border: 'rgba(248,113,113,0.45)' },
    { bg: 'rgba(21,128,61,0.2)', border: 'rgba(74,222,128,0.45)' },
    { bg: 'rgba(161,98,7,0.2)', border: 'rgba(250,204,21,0.45)' },
];

export default function HouseLeaderboard() {
    const { data: leaderboard, isLoading: loadingLb } = useQuery({
        queryKey: ['house-points'],
        queryFn: async () => {
            const { data } = await api.get('/admin/house-points');
            return data;
        },
        refetchInterval: 10000,
    });

    const { data: houseConfig } = useQuery({
        queryKey: ['house-config'],
        queryFn: async () => {
            const { data } = await api.get('/admin/house-config');
            return data; // sorted by house_index
        },
        staleTime: 60000,
    });

    if (loadingLb) return (
        <div className="animate-pulse h-36 glass-panel rounded-2xl mb-10 animate-shimmer"></div>
    );

    const getHouseInfo = (houseIndex) => {
        const config = houseConfig?.find(h => h.house_index === houseIndex);
        return {
            name: config?.name || `House ${houseIndex}`,
            emoji: config?.emoji || '🏠',
            color: config?.color || '#fff',
        };
    };

    return (
        <div className="glass-panel p-6 rounded-2xl mb-10">
            <h2 className="font-circus text-2xl text-gradient flex items-center gap-2 mb-6">
                🏆 House Standings
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {leaderboard?.map((house, idx) => {
                    const ci = typeof house.house === 'number' ? house.house % 4 : idx % 4;
                    const style = HOUSE_STYLES[ci];
                    const { name, emoji, color } = getHouseInfo(ci);
                    const rank = idx + 1;
                    return (
                        <div
                            key={house.house}
                            className="relative overflow-hidden p-4 rounded-xl backdrop-blur-sm transform hover:scale-105 transition-transform"
                            style={{ background: style.bg, border: `1px solid ${style.border}` }}
                        >
                            <div className="text-xs font-semibold uppercase tracking-widest mb-1"
                                style={{ color: 'var(--color-cream-muted)' }}>
                                Rank {rank}
                            </div>
                            <div className="font-circus text-lg mb-2 flex items-center gap-1" style={{ color: 'var(--color-cream)' }}>
                                <span>{emoji}</span> {name}
                            </div>
                            <div className="text-3xl font-black" style={{ color }}>
                                {(house.total_points || 0).toLocaleString()}
                                <span className="text-sm font-normal ml-1" style={{ color: 'var(--color-cream-muted)' }}>pts</span>
                            </div>
                            <div className="absolute -bottom-3 -right-2 text-7xl font-black opacity-[0.06]"
                                style={{ color: 'var(--color-cream)' }}>
                                {rank}
                            </div>
                        </div>
                    );
                })}
                {(!leaderboard || leaderboard.length === 0) && (
                    <div className="col-span-full text-center py-6" style={{ color: 'var(--color-cream-muted)' }}>
                        No house points recorded yet.
                    </div>
                )}
            </div>
        </div>
    );
}
