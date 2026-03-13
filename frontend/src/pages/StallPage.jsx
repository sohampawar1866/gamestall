import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import TierSelector from '../components/TierSelector';

export default function StallPage() {
    const { id } = useParams();

    const { data: stall, isLoading } = useQuery({
        queryKey: ['stall', id],
        queryFn: async () => {
            const { data } = await api.get(`/stalls/${id}`);
            return data;
        },
    });

    if (isLoading) {
        return (
            <div className="min-h-screen">
                <Navbar />
                <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse space-y-8">
                    <div className="h-64 glass-panel rounded-2xl w-full"></div>
                    <div className="h-10 glass-panel rounded-xl w-1/3"></div>
                    <div className="h-40 glass-panel rounded-xl w-full"></div>
                </div>
            </div>
        );
    }

    if (!stall) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center">
                <h1 className="text-2xl text-red-400 mb-4">Stall not found</h1>
                <Link to="/" className="underline" style={{ color: 'var(--color-primary)' }}>Back to Home</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-20">
            <Navbar />

            {/* Hero */}
            <div className="relative w-full h-[40vh] md:h-[50vh]">
                {stall.image_url ? (
                    <img src={stall.image_url} alt={stall.name} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full" style={{ background: 'linear-gradient(135deg, #38240D, #1C0F05)' }}></div>
                )}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #1C0F05 0%, rgba(28,15,5,0.5) 60%, transparent 100%)' }}></div>

                <div className="absolute bottom-0 left-0 w-full p-6 md:p-12">
                    <div className="max-w-7xl mx-auto">
                        <Link to="/" className="mb-4 inline-block text-sm transition-colors" style={{ color: 'var(--color-cream-muted)' }}>
                            ← Back to Stalls
                        </Link>
                        <h1 className="text-4xl md:text-6xl font-black mb-2 tracking-tight" style={{ color: 'var(--color-cream)' }}>
                            {stall.name}
                        </h1>
                        <p className="text-lg md:text-xl max-w-2xl" style={{ color: 'var(--color-cream-muted)' }}>
                            {stall.description}
                        </p>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-16">
                {stall.games?.length === 0 ? (
                    <div className="glass-panel p-8 text-center rounded-2xl" style={{ color: 'var(--color-cream-muted)' }}>
                        No active games available at this stall right now.
                    </div>
                ) : (
                    stall.games?.map(game => (
                        <div key={game.id} className="glass-panel p-6 md:p-8 rounded-3xl" style={{ border: '1px solid rgba(192,88,0,0.2)' }}>
                            <div className="flex flex-col md:flex-row gap-8 items-start">
                                {game.image_url && (
                                    <img src={game.image_url} alt={game.name} className="w-full md:w-1/3 rounded-xl object-cover h-48 md:h-auto" />
                                )}
                                <div className="flex-1 w-full">
                                    <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--color-primary)' }}>{game.name}</h2>
                                    <p className="mb-8 max-w-3xl leading-relaxed" style={{ color: 'var(--color-cream-muted)' }}>{game.description}</p>
                                    <h3
                                        className="text-xl font-semibold mb-4 pb-2"
                                        style={{ color: 'var(--color-cream)', borderBottom: '1px solid rgba(192,88,0,0.25)' }}
                                    >
                                        Select a Tier to Play
                                    </h3>
                                    <TierSelector game={game} />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </main>
        </div>
    );
}
