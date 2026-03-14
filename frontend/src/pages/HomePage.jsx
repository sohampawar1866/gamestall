import Navbar from '../components/Navbar';
import HouseLeaderboard from '../components/HouseLeaderboard';
import StallList from '../components/StallList';
import { useAuth } from '../store/useAuth';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';

const HOUSE_STYLES = [
    { bg: 'rgba(37,99,235,0.15)', border: 'rgba(96,165,250,0.4)' },
    { bg: 'rgba(185,28,28,0.15)', border: 'rgba(248,113,113,0.4)' },
    { bg: 'rgba(21,128,61,0.15)', border: 'rgba(74,222,128,0.4)' },
    { bg: 'rgba(161,98,7,0.15)', border: 'rgba(250,204,21,0.4)' },
];

export default function HomePage() {
    const { student, isAdmin } = useAuth();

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

    const getHouseInfo = (idx) => {
        const config = houseConfig?.find(h => h.house_index === idx);
        return {
            name: config?.name || `House ${idx}`,
            emoji: config?.emoji || '🏠',
            color: config?.color || '#fff',
            ...HOUSE_STYLES[idx % 4],
        };
    };

    return (
        <div className="w-full min-h-screen pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <div className="mb-10">
                    <h1 className="font-circus text-5xl md:text-6xl text-gradient mb-3">
                        Welcome to the Fest!
                    </h1>
                    <p style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                        Play games at the stalls and win house points! 🎪
                    </p>
                </div>

                {/* Identity Banner for Logged-In Students */}
                {student && !isAdmin && typeof student.house === 'number' && (() => {
                    const hi = getHouseInfo(student.house % 4);
                    return (
                        <div className="mb-10 p-6 rounded-2xl glass-panel relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
                            style={{ background: hi.bg, border: `1px solid ${hi.border}` }}>

                            <div className="z-10 text-center md:text-left">
                                <h2 className="text-xl md:text-2xl font-bold tracking-wide mb-1" style={{ color: 'var(--color-cream)' }}>
                                    Hello, {(student.name || student.email || 'there').split(' ')[0]}! 👋
                                </h2>
                                <p style={{ color: 'var(--color-cream-muted)' }}>
                                    You are representing <span className="font-circus text-2xl mx-1" style={{ color: hi.color }}>{hi.emoji} {hi.name}</span> House.
                                </p>
                            </div>

                            <div className="z-10 text-center md:text-right">
                                <div className="text-sm tracking-widest uppercase mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                                    Your Contribution
                                </div>
                                <div className="text-4xl md:text-5xl font-black font-circus drop-shadow-md" style={{ color: hi.color }}>
                                    {myData?.total_points_contributed || 0} <span className="text-xl font-sans text-opacity-70">pts</span>
                                </div>
                            </div>

                            <div className="absolute -right-4 -top-8 text-9xl opacity-10 pointer-events-none">
                                {hi.emoji}
                            </div>
                        </div>
                    );
                })()}

                <HouseLeaderboard />
                <StallList />
            </main>
        </div>
    );
}
