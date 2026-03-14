import Navbar from '../components/Navbar';
import HouseLeaderboard from '../components/HouseLeaderboard';
import StallList from '../components/StallList';
import { useAuth } from '../store/useAuth';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import { useEffect } from 'react';

const HOUSE_STYLES = [
    { bg: 'rgba(37,99,235,0.15)', border: 'rgba(96,165,250,0.4)' },
    { bg: 'rgba(185,28,28,0.15)', border: 'rgba(248,113,113,0.4)' },
    { bg: 'rgba(21,128,61,0.15)', border: 'rgba(74,222,128,0.4)' },
    { bg: 'rgba(161,98,7,0.15)', border: 'rgba(250,204,21,0.4)' },
];

export default function HomePage() {
    const { student, isAdmin } = useAuth();

    useEffect(() => {
        document.title = 'Game Stalls — Abhivyakti';
    }, []);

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
            color: config?.color || '#fff',
            ...HOUSE_STYLES[idx % 4],
        };
    };

    return (
        <div className="w-full min-h-screen pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-8">
                <div className="mb-5 md:mb-10">
                    <h1 className="font-circus text-2xl sm:text-4xl md:text-6xl text-gradient mb-1 md:mb-3">
                        Welcome to the Fest!
                    </h1>
                    <p className="text-xs sm:text-sm md:text-base" style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                        Play games at the stalls and win house points! 🎪
                    </p>
                </div>

                {/* Identity Banner for Logged-In Students */}
                {student && !isAdmin && typeof student.house === 'number' && (() => {
                    const hi = getHouseInfo(student.house % 4);
                    return (
                        <div className="mb-5 md:mb-10 p-3 sm:p-6 rounded-xl md:rounded-2xl glass-panel relative overflow-hidden flex flex-row items-center justify-between gap-2 md:gap-6"
                            style={{ background: hi.bg, border: `1px solid ${hi.border}` }}>

                            <div className="z-10 text-left">
                                <h2 className="text-sm sm:text-xl md:text-2xl font-bold tracking-wide mb-0.5" style={{ color: 'var(--color-cream)' }}>
                                    Hello, {(student.name || student.email || 'there').split(' ')[0]}! 👋
                                </h2>
                                <p className="text-xs sm:text-sm" style={{ color: 'var(--color-cream-muted)' }}>
                                    Representing <span className="font-circus text-sm sm:text-xl mx-0.5" style={{ color: hi.color }}>{hi.name}</span> House
                                </p>
                            </div>

                            <div className="z-10 text-right shrink-0">
                                <div className="text-[10px] sm:text-sm tracking-widest uppercase mb-0.5" style={{ color: 'var(--color-cream-muted)' }}>
                                    Your Contribution
                                </div>
                                <div className="text-2xl sm:text-4xl md:text-5xl font-black font-circus drop-shadow-md" style={{ color: hi.color }}>
                                    {myData?.total_points_contributed || 0} <span className="text-sm sm:text-xl font-sans">pts</span>
                                </div>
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
