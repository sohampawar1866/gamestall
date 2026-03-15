import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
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
            color: config?.color || '#fff',
        };
    };

    return (
        <div className="glass-panel p-3 sm:p-6 rounded-xl sm:rounded-2xl mb-6 md:mb-10">
            <h2 className="font-circus text-base sm:text-2xl text-gradient flex items-center gap-1 sm:gap-2 mb-3 sm:mb-6">
                🏆 House Standings
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
                {leaderboard?.map((house, idx) => {
                    const ci = typeof house.house === 'number' ? house.house % 4 : idx % 4;
                    const style = HOUSE_STYLES[ci];
                    const { name, color } = getHouseInfo(ci);
                    const rank = idx + 1;
                    return (
                        <Link
                            to={`/house/${ci}`}
                            key={house.house}
                            className="relative overflow-hidden p-3 sm:p-4 rounded-xl backdrop-blur-sm hover:scale-105 transition-transform cursor-pointer flex flex-col justify-between"
                            style={{ background: style.bg, border: `1px solid ${style.border}`, minHeight: '120px' }}
                        >
                            <div className="z-10">
                                <div className="text-[9px] sm:text-xs font-semibold uppercase tracking-widest mb-1"
                                    style={{ color: 'var(--color-cream-muted)' }}>
                                    #{rank}
                                </div>
                                <div className="font-circus text-sm sm:text-lg leading-tight mb-1 sm:mb-2" style={{ color: 'var(--color-cream)' }}>
                                    {name}
                                </div>
                                <div className="text-xl sm:text-3xl font-black leading-none" style={{ color }}>
                                    {(house.total_points || 0).toLocaleString()}
                                    <span className="text-[10px] sm:text-sm font-normal ml-0.5" style={{ color: 'var(--color-cream-muted)' }}>pts</span>
                                </div>
                            </div>
                            <div className="z-10 mt-3 text-[10px] sm:text-xs font-medium tracking-wide opacity-80 hover:opacity-100 transition-opacity flex items-center gap-1" style={{ color: color }}>
                                view ranks &rarr;
                            </div>
                            <div className="absolute -bottom-2 -right-1 text-5xl sm:text-7xl font-black opacity-[0.06]"
                                style={{ color: 'var(--color-cream)' }}>
                                {rank}
                            </div>
                        </Link>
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
