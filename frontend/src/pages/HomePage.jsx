import Navbar from '../components/Navbar';
import HouseLeaderboard from '../components/HouseLeaderboard';
import StallList from '../components/StallList';

export default function HomePage() {
    return (
        <div className="w-full min-h-screen pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-white mb-2">Welcome to the Fest</h1>
                    <p className="text-gray-400">Play games to win points for your house!</p>
                </div>

                <HouseLeaderboard />

                <StallList />
            </main>
        </div>
    );
}
