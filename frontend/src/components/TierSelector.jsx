import { useState } from 'react';
import PaymentModal from './PaymentModal';

export default function TierSelector({ game }) {
    const [selectedTier, setSelectedTier] = useState(null);

    if (!game?.tiers || game.tiers.length === 0) {
        return <p className="text-gray-400 italic">No pricing tiers available.</p>;
    }

    return (
        <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {game.tiers.map(tier => (
                    <div
                        key={tier.id}
                        className="group relative overflow-hidden glass-panel rounded-2xl border border-purple-500/30 hover:border-orange-500 transition-all duration-300 cursor-pointer p-6 flex flex-col justify-between"
                    >
                        {/* Tries badge */}
                        <div className="absolute top-4 right-4 bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                            {tier.tries} {tier.tries === 1 ? 'Try' : 'Tries'}
                        </div>

                        <div>
                            <h4 className="text-xl font-bold mb-1 text-white">{tier.name}</h4>
                            <p className="text-sm text-gray-400 mb-6 min-h-[40px]">{tier.description}</p>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300">
                                ₹{tier.price_paise / 100}
                            </div>
                            <button
                                onClick={() => setSelectedTier(tier)}
                                className="bg-purple-600 hover:bg-orange-500 text-white font-bold py-2 px-6 rounded-xl transition-colors duration-300 shadow-lg shadow-purple-500/30"
                            >
                                Play
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {selectedTier && (
                <PaymentModal
                    tier={selectedTier}
                    game={game}
                    onClose={() => setSelectedTier(null)}
                />
            )}
        </div>
    );
}
