import { useLocation, Link, Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function ReceiptPage() {
    const location = useLocation();
    const receipt = location.state?.receipt;

    if (!receipt) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen pb-20">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
                <div className="glass-panel p-8 md:p-12 rounded-3xl border border-green-500/30 text-center relative overflow-hidden">

                    {/* Confetti-like background blob */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 bg-green-500/20 blur-[100px] rounded-full pointer-events-none"></div>

                    <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/40">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-black text-white mb-2">Payment Successful!</h1>
                    <p className="text-green-300 font-medium mb-10">Your transaction has been confirmed.</p>

                    <div className="bg-black/40 rounded-2xl p-6 md:p-8 text-left max-w-md mx-auto relative z-10">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6 border-b border-gray-700 pb-2">Transaction Details</h3>

                        <div className="space-y-4">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Transaction ID</span>
                                <span className="text-white font-mono text-sm">{receipt.transaction_id}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Game</span>
                                <span className="text-white font-semibold text-right">{receipt.game_name}<br /><span className="text-xs text-gray-500 font-normal">{receipt.stall_name}</span></span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400">Tier Selected</span>
                                <span className="text-purple-300 font-medium bg-purple-500/20 px-2 py-1 rounded">{receipt.tier_name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Tries Granted</span>
                                <span className="text-white font-bold">{receipt.tries}</span>
                            </div>

                            <hr className="border-gray-700 my-4" />

                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Amount Paid</span>
                                <span className="text-2xl font-black text-white">{receipt.amount_paid}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 mb-10">
                        <div className="inline-block bg-gradient-to-r from-orange-500/20 to-yellow-500/20 border border-orange-500/30 px-6 py-4 rounded-2xl">
                            <p className="text-gray-300 text-sm mb-1">You just earned</p>
                            <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300">
                                {receipt.house_points_awarded} House Points! 🏆
                            </p>
                        </div>
                    </div>

                    <p className="text-gray-400 text-sm mb-8">Show this screen to the stall owner to play.</p>

                    <Link
                        to="/"
                        className="inline-block bg-white text-black hover:bg-gray-200 font-bold py-3 px-8 rounded-xl transition-colors shadow-lg"
                    >
                        Back to Home
                    </Link>
                </div>
            </main>
        </div>
    );
}
