import Navbar from '../components/Navbar';
import HouseLeaderboard from '../components/HouseLeaderboard';
import StallList from '../components/StallList';

export default function HomePage() {
    return (
        <div className="w-full min-h-screen pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <div className="mb-10">
                    {/* Circus-style decorative welcome heading */}
                    <h1 className="font-circus text-5xl md:text-6xl text-gradient mb-3">
                        Welcome to the Fest!
                    </h1>
                    <p style={{ color: 'var(--color-cream-muted)', fontFamily: 'var(--font-body)' }}>
                        Play games at the stalls and win house points! 🎪
                    </p>
                </div>

                <HouseLeaderboard />

                <StallList />
            </main>
        </div>
    );
}
