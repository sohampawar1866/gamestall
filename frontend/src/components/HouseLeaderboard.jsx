import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';

const HOUSE_COLORS = [
    'bg-blue-500 border-blue-400',
    'bg-red-500 border-red-400',
    'bg-green-500 border-green-400',
    'bg-yellow-500 border-yellow-400',
];
const HOUSE_NAMES = ['Agni', 'Vayu', 'Jal', 'Prithvi']; // Example names

export default function HouseLeaderboard() {
    const { data: leaderboard, isLoading } = useQuery({
        queryKey: ['house-points'],
        queryFn: async () => {
            const { data } = await api.get('/admin/house-points');
            return data;
        },
        refetchInterval: 10000, // poll every 10s
    });

    if (isLoading) return <div className="animate-pulse h-32 glass-panel rounded-xl"></div>;

    return (
        <div className="glass-panel p-6 rounded-2xl mb-10 border-purple-500/30">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <span className="text-gradient">🏆 House Standings</span>
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {leaderboard?.map((house, idx) => {
                    const rank = idx + 1;
                    const houseInfoIndex = house.house;
                    return (
                        <div
                            key={house.house}
                            className={`relative overflow-hidden p-4 rounded-xl border ${HOUSE_COLORS[houseInfoIndex]} bg-opacity-20 backdrop-blur-sm transform hover:scale-105 transition-transform`}
                        >
                            <div className="text-xs font-bold uppercase tracking-wider mb-1 opacity-80">
                                Rank {rank}
                            </div>
                            <div className="text-lg font-bold mb-2">
                                House {HOUSE_NAMES[houseInfoIndex] || houseInfoIndex}
                            </div>
                            <div className="text-3xl font-black">
                                {house.total_points.toLocaleString()} <span className="text-sm font-normal opacity-70">pts</span>
                            </div>

                            {/* Decorative background element */}
                            <div className="absolute -bottom-4 -right-4 text-6xl opacity-10 font-black">
                                {rank}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
}
