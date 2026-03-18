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
                title: 'Creating & Managing Stalls',
                content: [
                    'Go to the Setup tab and use "Create New Stall" to add a new game stall. Give it a clear name (e.g. "Ring Toss Arena") and the owner\'s name.',
                    'You are the only person who can create or delete stalls — regular admins cannot do this.',
                    'Each stall is a separate game area with its own games, pricing tiers, and owner.',
                    '⚠️ Avoid creating duplicate stalls with the same name — it will confuse students and stall owners.',
                ]
            },
            {
                icon: '🎯',
                title: 'Adding Games to a Stall',
                content: [
                    'After creating a stall, use "Manage Games" to add games under a stall. Every stall can have multiple games.',
                    'Games appear on the student-facing page for that stall. Give them names students will recognise (e.g. "Classic Ring Toss").',
                    '⚠️ Don\'t create a game under the wrong stall — there is no way to move it.',
                ]
            },
            {
                icon: '🎟️',
                title: 'Setting Pricing Tiers',
                content: [
                    'Under each game, add tiers that represent different pricing options (e.g. "3 Tries - ₹30", "5 Tries - ₹50").',
                    'Set the price in Rupees and the number of tries. Students will see and pick from these options.',
                    '⚠️ You cannot change a tier\'s price after a student has paid for it. Plan tier prices carefully before going live.',
                    '⚠️ Do not set price to ₹0 — Razorpay does not support zero-amount payments.',
                ]
            },
            {
                icon: '🔑',
                title: 'Creating Stall Owner Logins',
                content: [
                    'Use "Create Stall Owner Login" to assign a dedicated login to each stall. This lets the stall owner monitor their own revenue and transactions.',
                    'The owner logs in at /admin/login with the email and password you set here.',
                    '⚠️ Only create one owner login per stall. Creating multiple logins for the same stall may cause confusion.',
                    "⚠️ Never share the superadmin login credentials with a stall owner — they should only use their own dedicated login.",
                ]
            },
            {
                icon: '👤',
                title: 'Creating Admin Accounts',
                content: [
                    'Admins can manage games and tiers, view all transactions, and see revenue across all stalls — but cannot create new stalls.',
                    'Only create admin accounts for trusted people on the organiser team.',
                    '⚠️ Admins have broad visibility. Do not create admin accounts for stall owners — use Stall Owner Login for them instead.',
                ]
            },
            {
                icon: '💰',
                title: 'Revenue Tab',
                content: [
                    'The Revenue tab shows the total money collected across all stalls, broken down by stall → game → tier.',
                    'All amounts shown are the actual money paid by students. This data updates live as payments come in.',
                    'If a payment shows as "pending" in the transactions list, you can use the Recheck button to force-verify it.',
                ]
            },
            {
                icon: '🏠',
                title: 'House Points & Rankings',
                content: [
                    'Every time a student makes a payment, their house earns points automatically based on the amount paid.',
                    'You can view house rankings by clicking the trophy icon on the admin dashboard.',
                    '⚠️ There is no manual way to add or remove house points — they are assigned automatically on each successful payment.',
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
                    'Go to the Setup tab → "Manage Games" to add new games to existing stalls.',
                    'You can also toggle games on/off using the active switch. Inactive games are hidden from students.',
                    '⚠️ If you deactivate a game mid-event, students who already paid can still see it on their receipt but cannot pay again.',
                    '⚠️ You cannot create or delete stalls. Only the super admin can do that.',
                ]
            },
            {
                icon: '🎟️',
                title: 'Managing Tiers',
                content: [
                    'Use "Manage Tiers" to add pricing options to games. Each tier is a combination of tries and price.',
                    '⚠️ Tier prices cannot be edited after students have started paying. Plan these carefully.',
                    'You can deactivate a tier to hide it from students without deleting it.',
                ]
            },
            {
                icon: '📋',
                title: 'Transactions Tab',
                content: [
                    'The Transactions tab shows live payment data — who paid, for which game, which tier, and when.',
                    'Payments marked as "Pending" can be force-verified using the Recheck button.',
                    '"Failed" payments usually mean the student closed the payment window before completing. The money is NOT deducted in this case.',
                    'If a student says money was deducted but payment is still showing as failed, use the Recheck button to check.',
                ]
            },
            {
                icon: '💰',
                title: 'Revenue Tab',
                content: [
                    'The Revenue tab shows money collected broken down by stall → game → tier.',
                    'You can see all stalls\' revenue here — this is platform wide.',
                    'Stall owners, on the other hand, can only see their own stall\'s revenue.',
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
                title: 'Your Revenue Dashboard',
                content: [
                    'The Revenue tab shows exactly how much money your stall has collected — broken down by game and tier.',
                    'All amounts update live as payments come in. Refresh the page if you don\'t see recent payments.',
                    'This view is private to you — you only see your own stall\'s data, not other stalls.',
                ]
            },
            {
                icon: '📋',
                title: 'Checking Transactions',
                content: [
                    'The Transactions tab lists every payment attempt for your stall, including the student\'s name, game, tier, amount, and status.',
                    'Look for payment status — "Paid" means successful, "Pending" is still being processed, "Failed" means it did not go through.',
                    'If a student says they paid but you don\'t see it, use the 🔄 Recheck button next to their order. This re-checks the payment status with Razorpay.',
                ]
            },
            {
                icon: '⚠️',
                title: 'If a Student\'s Money Was Deducted But Payment Shows Failed',
                content: [
                    'Ask the student to show you their bank SMS or UPI app screenshot with the transaction reference.',
                    'Find their order in your Transactions tab and press the 🔄 Recheck button.',
                    'If the payment was genuinely captured, the status will update to Paid automatically.',
                    'If it still shows as Failed after rechecking, the money was likely auto-refunded by the bank or UPI. It will return to the student within 5–7 working days.',
                    '⚠️ Do not issue manual refunds or let students play for free — always use the Recheck button first.',
                ]
            },
            {
                icon: '🎯',
                title: 'What You Can and Cannot Do',
                content: [
                    '✅ You can view your stall\'s transactions and revenue.',
                    '✅ You can recheck pending or failed payments.',
                    '❌ You cannot create new games, tiers, stalls, or admin accounts.',
                    '❌ You cannot see data from other stalls.',
                    '❌ You cannot issue refunds directly — contact the super admin for that.',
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
