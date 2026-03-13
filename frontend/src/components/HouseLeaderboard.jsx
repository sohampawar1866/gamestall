import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';

const HOUSE_COLORS = [
    { bg: 'rgba(37,99,235,0.25)', border: 'rgba(96,165,250,0.5)' },  // Blue — Agni (recolored)
    { bg: 'rgba(185,28,28,0.25)', border: 'rgba(248,113,113,0.5)' },  // Red — Vayu
    { bg: 'rgba(21,128,61,0.25)', border: 'rgba(74,222,128,0.5)' },  // Green — Jal
    { bg: 'rgba(161,98,7,0.25)', border: 'rgba(250,204,21,0.5)' },  // Amber — Prithvi
];
const HOUSE_NAMES = ['Agni', 'Vayu', 'Jal', 'Prithvi'];

export default function HouseLeaderboard() {
    const { data: leaderboard, isLoading } = useQuery({
        queryKey: ['house-points'],
        queryFn: async () => {
            const { data } = await api.get('/admin/house-points');
            return data;
        },
        refetchInterval: 10000,
    });

    if (isLoading) return <div className="animate-pulse h-32 glass-panel rounded-xl"></div>;

    return (
        <div className="glass-panel p-6 rounded-2xl mb-10" style={{ borderColor: 'rgba(192,88,0,0.3)' }}>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <span className="text-gradient">🏆 House Standings</span>
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {leaderboard?.map((house, idx) => {
                    const rank = idx + 1;
                    const ci = typeof house.house === 'number' ? house.house % 4 : idx % 4;
                    const colors = HOUSE_COLORS[ci];
                    return (
                        <div
                            key={house.house}
                            className="relative overflow-hidden p-4 rounded-xl backdrop-blur-sm transform hover:scale-105 transition-transform"
                            style={{ background: colors.bg, border: `1px solid ${colors.border}` }}
                        >
                            <div className="text-xs font-bold uppercase tracking-wider mb-1 opacity-70" style={{ color: 'var(--color-cream)' }}>
                                Rank {rank}
                            </div>
                            <div className="text-lg font-bold mb-2" style={{ color: 'var(--color-cream)' }}>
                                {HOUSE_NAMES[ci] || `House ${house.house}`}
                            </div>
                            <div className="text-3xl font-black" style={{ color: 'var(--color-cream)' }}>
                                {house.total_points?.toLocaleString() || 0}{' '}
                                <span className="text-sm font-normal opacity-60">pts</span>
                            </div>
                            <div className="absolute -bottom-4 -right-4 text-6xl opacity-10 font-black" style={{ color: 'var(--color-cream)' }}>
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
