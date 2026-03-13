import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';

const HOUSE_STYLES = [
    { bg: 'rgba(37,99,235,0.2)', border: 'rgba(96,165,250,0.45)', pointColor: '#93c5fd' },
    { bg: 'rgba(185,28,28,0.2)', border: 'rgba(248,113,113,0.45)', pointColor: '#fca5a5' },
    { bg: 'rgba(21,128,61,0.2)', border: 'rgba(74,222,128,0.45)', pointColor: '#86efac' },
    { bg: 'rgba(161,98,7,0.2)', border: 'rgba(250,204,21,0.45)', pointColor: '#fde047' },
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

    if (isLoading) return (
        <div className="animate-pulse h-36 glass-panel rounded-2xl mb-10 animate-shimmer"></div>
    );

    return (
        <div className="glass-panel p-6 rounded-2xl mb-10">
            {/* Circus-style section heading */}
            <h2 className="font-circus text-2xl text-gradient flex items-center gap-2 mb-6">
                🏆 House Standings
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {leaderboard?.map((house, idx) => {
                    const ci = typeof house.house === 'number' ? house.house % 4 : idx % 4;
                    const style = HOUSE_STYLES[ci];
                    const rank = idx + 1;
                    return (
                        <div
                            key={house.house}
                            className="relative overflow-hidden p-4 rounded-xl backdrop-blur-sm transform hover:scale-105 transition-transform"
                            style={{ background: style.bg, border: `1px solid ${style.border}` }}
                        >
                            {/* Rank badge */}
                            <div className="text-xs font-semibold uppercase tracking-widest mb-1"
                                style={{ color: 'var(--color-cream-muted)' }}>
                                Rank {rank}
                            </div>
                            {/* House name — circus font */}
                            <div className="font-circus text-lg mb-2" style={{ color: 'var(--color-cream)' }}>
                                {HOUSE_NAMES[ci] || `House ${house.house}`}
                            </div>
                            {/* Points in Poppins */}
                            <div className="text-3xl font-black" style={{ color: style.pointColor }}>
                                {(house.total_points || 0).toLocaleString()}
                                <span className="text-sm font-normal ml-1" style={{ color: 'var(--color-cream-muted)' }}>pts</span>
                            </div>
                            {/* Decorative rank watermark */}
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
