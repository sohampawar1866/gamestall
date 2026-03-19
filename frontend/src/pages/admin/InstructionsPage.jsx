import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/useAuth';

const SECTIONS = {
    superadmin: {
        title: 'Super Admin Guide',
        emoji: '👑',
        accentColor: '#f59e0b',
        accentBg: 'rgba(245,158,11,0.1)',
        accentBorder: 'rgba(245,158,11,0.3)',
        sections: [
            {
                icon: '🎪',
                title: 'Stalls & Logins',
                content: [
                    'Create new stalls and assign a unique Stall Owner email/password to each.',
                    '⚠️ Never share your Super Admin password. Stall owners must use their own dedicated login.',
                ]
            },
            {
                icon: '🎯',
                title: 'Games & Tiers',
                content: [
                    'Add games to stalls and set up pricing tiers (e.g., "5 Tries - ₹50").',
                    '⚠️ You cannot edit a price once students have started paying for it.',
                ]
            },
            {
                icon: '📋',
                title: 'Live Tracking',
                content: [
                    'Track live Revenue and Transactions across the entire fest.',
                    'If a payment is stuck as "Pending", use the 🔄 Recheck button to instantly verify it.',
                ]
            },
            {
                icon: '🏠',
                title: 'House Points',
                content: [
                    'House points are given automatically every time a payment succeeds. You do not need to add them manually.',
                ]
            },
        ]
    },
    admin: {
        title: 'Admin Guide',
        emoji: '🛡️',
        accentColor: '#38bdf8',
        accentBg: 'rgba(56,189,248,0.1)',
        accentBorder: 'rgba(56,189,248,0.3)',
        sections: [
            {
                icon: '🎯',
                title: 'Managing Games',
                content: [
                    'Add games and pricing tiers to existing stalls.',
                    '⚠️ You cannot create new stalls or new admin accounts. Ask a Super Admin to do this.',
                ]
            },
            {
                icon: '📋',
                title: 'Transactions & Revenue',
                content: [
                    'View live payments and total revenue across all stalls in the fest.',
                    'Use the 🔄 Recheck button next to a transaction if a student\\'s payment is stuck on "Pending".',
                ]
            },
        ]
    },
    stall_owner: {
        title: 'Stall Owner Guide',
        emoji: '🎪',
        accentColor: '#4ade80',
        accentBg: 'rgba(74,222,128,0.1)',
        accentBorder: 'rgba(74,222,128,0.3)',
        sections: [
            {
                icon: '💰',
                title: 'Your Dashboard',
                content: [
                    'Track exactly how much money your specific stall has made today in real-time.',
                    'Watch Live Transactions to see exactly who just paid for your games.',
                ]
            },
            {
                icon: '🔄',
                title: 'The Recheck Button',
                content: [
                    'If a student shows you they paid on their UPI app, but your screen says "Pending" or "Failed", hit the 🔄 Recheck button.',
                    'If the payment was real, our system will securely pull it and switch it to "Paid".',
                    '⚠️ Never let a student play for free if their payment failed. Always hit Recheck first to confirm.',
                ]
            },
            {
                icon: '❌',
                title: 'Limits',
                content: [
                    'You cannot see other stalls\\' data, edit prices, or issue refunds.',
                ]
            },
        ]
    }
};

export default function InstructionsPage() {
    const navigate = useNavigate();
    const { adminUser } = useAuth();
    const role = adminUser?.role || 'admin';

    // stall_owner may map to stall_owner key
    const guideKey = SECTIONS[role] ? role : 'admin';
    const guide = SECTIONS[guideKey];

    return (
        <div className="min-h-screen px-4 py-8 sm:py-12 max-w-3xl mx-auto" style={{ color: 'var(--color-cream)' }}>
            {/* Back button */}
            <button
                onClick={() => navigate('/admin')}
                className="mb-6 flex items-center gap-2 text-sm font-medium transition-colors hover:opacity-80"
                style={{ color: 'var(--color-cream-muted)' }}
            >
                ← Back to Dashboard
            </button>

            {/* Header */}
            <div className="glass-panel p-6 sm:p-8 rounded-2xl sm:rounded-3xl mb-6" style={{ border: `1px solid ${guide.accentBorder}`, background: guide.accentBg }}>
                <div className="text-4xl mb-2">{guide.emoji}</div>
                <h1 className="font-circus text-2xl sm:text-3xl mb-1" style={{ color: guide.accentColor }}>{guide.title}</h1>
                <p className="text-sm" style={{ color: 'var(--color-cream-muted)' }}>
                    Everything you need to know to use this system effectively. Read through before you start.
                </p>
            </div>

            {/* Sections */}
            <div className="space-y-4">
                {guide.sections.map((section, i) => (
                    <div key={i} className="glass-panel p-4 sm:p-6 rounded-xl sm:rounded-2xl" style={{ border: '1px solid rgba(192,88,0,0.2)' }}>
                        <h2 className="font-bold text-base sm:text-lg mb-3 flex items-center gap-2">
                            <span>{section.icon}</span>
                            <span style={{ color: 'var(--color-cream)' }}>{section.title}</span>
                        </h2>
                        <ul className="space-y-2">
                            {section.content.map((line, j) => {
                                const isWarning = line.startsWith('⚠️');
                                const isCheck = line.startsWith('✅') || line.startsWith('❌');
                                return (
                                    <li
                                        key={j}
                                        className="text-sm leading-relaxed pl-3 border-l-2"
                                        style={{
                                            borderColor: isWarning
                                                ? 'rgba(251,191,36,0.5)'
                                                : `rgba(192,88,0,0.3)`,
                                            color: isWarning ? '#fbbf24' : isCheck ? 'var(--color-cream)' : 'var(--color-cream-muted)',
                                        }}
                                    >
                                        {line}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>

            {/* Footer note */}
            <div className="mt-8 text-center text-xs" style={{ color: 'var(--color-cream-muted)' }}>
                If you have questions not covered here, contact the event organiser.
            </div>
        </div>
    );
}
