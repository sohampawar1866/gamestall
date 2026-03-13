import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function StallList() {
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
                    <div key={i} className="animate-pulse h-64 glass-panel rounded-2xl"></div>
                ))}
            </div>
        );
    }

    if (error) {
        return <div className="text-red-400 p-4 glass-panel rounded-xl">Failed to load stalls.</div>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Active Game Stalls</h2>
            {stalls?.length === 0 ? (
                <div className="text-gray-400 text-center py-10 glass-panel rounded-2xl">
                    No active stalls available at the moment.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stalls?.map(stall => (
                        <Link
                            to={`/stall/${stall.id}`}
                            key={stall.id}
                            className="group relative glass-panel rounded-2xl overflow-hidden hover:-translate-y-1 transition-all duration-300 hover:shadow-purple-500/20 hover:shadow-2xl border border-transparent hover:border-purple-500/50"
                        >
                            {stall.image_url ? (
                                <img
                                    src={stall.image_url}
                                    alt={stall.name}
                                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                            ) : (
                                <div className="w-full h-48 bg-purple-900/30 flex items-center justify-center">
                                    <span className="text-4xl">🎪</span>
                                </div>
                            )}

                            <div className="p-5">
                                <h3 className="text-xl font-bold mb-2 group-hover:text-orange-400 transition-colors">
                                    {stall.name}
                                </h3>
                                <p className="text-gray-400 text-sm line-clamp-2 mb-4">
                                    {stall.description || "Come play and win house points!"}
                                </p>
                                <div className="flex justify-between items-center text-xs text-purple-300">
                                    <span>{stall.games?.length || 0} games</span>
                                    <span className="font-semibold px-2 py-1 bg-purple-500/20 rounded-md">View Games →</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
