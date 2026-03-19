import { useState } from 'react';
import PaymentModal from './PaymentModal';

export default function TierSelector({ game }) {
    const [selectedTier, setSelectedTier] = useState(null);

    if (!game?.tiers || game.tiers.length === 0) {
        return <p className="italic" style={{ color: 'var(--color-cream-muted)' }}>No pricing tiers available.</p>;
    }

    return (
        <div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
                {game.tiers.map(tier => (
                    <div
                        key={tier.id}
                        className="group relative overflow-hidden glass-panel rounded-xl sm:rounded-2xl transition-all duration-300 cursor-pointer p-3 sm:p-6 flex flex-col justify-between hover:-translate-y-1"
                        style={{ border: '1px solid rgba(192,88,0,0.3)' }}
                        onMouseEnter={e => e.currentTarget.style.border = '1px solid rgba(192,88,0,0.8)'}
                        onMouseLeave={e => e.currentTarget.style.border = '1px solid rgba(192,88,0,0.3)'}
                    >
                        <div className="flex flex-col mb-2 sm:mb-4">
                            <div className="flex justify-between items-start gap-1.5 mb-1">
                                <h4 className="text-sm sm:text-lg md:text-xl font-bold break-words leading-tight" style={{ color: 'var(--color-cream)' }}>{tier.name}</h4>
                                <div
                                    className="shrink-0 text-[9px] sm:text-xs font-bold px-2 py-0.5 sm:px-3 sm:py-1 rounded-full shadow-lg mt-0.5"
                                    style={{ background: 'var(--color-primary-dark)', color: 'var(--color-cream)' }}
                                >
                                    {tier.tries} {tier.tries === 1 ? 'Try' : 'Tries'}
                                </div>
                            </div>
                            <p className="text-[10px] sm:text-xs md:text-sm min-h-[30px] sm:min-h-[40px] mt-1" style={{ color: 'var(--color-cream-muted)' }}>{tier.description}</p>
                        </div>

                        <div className="flex items-center justify-between">
                            <div
                                className="text-xl md:text-2xl font-black text-transparent bg-clip-text"
                                style={{ backgroundImage: 'linear-gradient(to right, #C05800, #FDFBD4)', WebkitBackgroundClip: 'text' }}
                            >
                                ₹{tier.price_paise / 100}
                            </div>
                            <button
                                onClick={() => setSelectedTier(tier)}
                                className="font-bold py-1.5 px-3 sm:py-2 sm:px-6 text-xs sm:text-sm rounded-lg sm:rounded-xl transition-colors duration-300 shadow-lg"
                                style={{ background: 'var(--color-primary-dark)', color: 'var(--color-cream)' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-primary)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'var(--color-primary-dark)'}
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
