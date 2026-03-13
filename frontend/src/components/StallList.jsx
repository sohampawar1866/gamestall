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
        return <div className="text-red-300 p-4 glass-panel rounded-xl">Failed to load stalls.</div>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--color-cream)' }}>Active Game Stalls</h2>
            {stalls?.length === 0 ? (
                <div className="text-center py-10 glass-panel rounded-2xl" style={{ color: 'var(--color-cream-muted)' }}>
                    No active stalls available at the moment.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stalls?.map(stall => (
                        <Link
                            to={`/stall/${stall.id}`}
                            key={stall.id}
                            className="group relative glass-panel rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1"
                            style={{ border: '1px solid rgba(192,88,0,0.2)' }}
                            onMouseEnter={e => e.currentTarget.style.border = '1px solid rgba(192,88,0,0.7)'}
                            onMouseLeave={e => e.currentTarget.style.border = '1px solid rgba(192,88,0,0.2)'}
                        >
                            {stall.image_url ? (
                                <img
                                    src={stall.image_url}
                                    alt={stall.name}
                                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                            ) : (
                                <div className="w-full h-48 flex items-center justify-center" style={{ background: 'rgba(113,54,0,0.3)' }}>
                                    <span className="text-4xl">🎪</span>
                                </div>
                            )}

                            <div className="p-5">
                                <h3 className="text-xl font-bold mb-2 transition-colors" style={{ color: 'var(--color-cream)' }}>
                                    {stall.name}
                                </h3>
                                <p className="text-sm line-clamp-2 mb-4" style={{ color: 'var(--color-cream-muted)' }}>
                                    {stall.description || "Come play and win house points!"}
                                </p>
                                <div className="flex justify-between items-center text-xs" style={{ color: 'var(--color-primary)' }}>
                                    <span>{stall.games?.length || 0} games</span>
                                    <span className="font-semibold px-2 py-1 rounded-md" style={{ background: 'rgba(192,88,0,0.2)' }}>
                                        View Games →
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
