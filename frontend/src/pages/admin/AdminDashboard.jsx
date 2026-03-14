import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../store/useAuth';

const STATUS_COLORS = {
    captured: { bg: 'rgba(34,197,94,0.15)', color: '#4ade80' },
    failed: { bg: 'rgba(239,68,68,0.15)', color: '#f87171' },
    default: { bg: 'rgba(234,179,8,0.15)', color: '#facc15' },
};

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('transactions');
    const queryClient = useQueryClient();
    const [verifyingId, setVerifyingId] = useState(null);
    const { student: adminUser } = useAuth();

    const isStallOwner = adminUser?.role === 'stall_owner';

    const forceVerifyOrder = async (orderId) => {
        try {
            setVerifyingId(orderId);
            const { data } = await api.post(`/admin/force-verify/${orderId}`);
            alert(data.message || 'Successfully manually synced from Razorpay.');
            queryClient.invalidateQueries(['admin-transactions']);
            queryClient.invalidateQueries(['admin-revenue']);
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to force verify order.');
        } finally {
            setVerifyingId(null);
        }
    };

    const { data: transactions, isLoading: loadingTx } = useQuery({
        queryKey: ['admin-transactions'],
        queryFn: async () => {
            const { data } = await api.get('/admin/transactions');
            return data;
        },
        enabled: activeTab === 'transactions',
    });

    const { data: revenue, isLoading: loadingRev } = useQuery({
        queryKey: ['admin-revenue'],
        queryFn: async () => {
            const { data } = await api.get('/admin/revenue');
            return data;
        },
        enabled: activeTab === 'revenue',
    });

    const tabs = ['transactions', 'revenue'];

    return (
        <div className="min-h-screen w-full pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                <h1 className="font-circus text-3xl mb-2" style={{ color: 'var(--color-cream)' }}>
                    {isStallOwner ? 'Stall Owner Dashboard' : 'Admin Dashboard'}
                </h1>

                {/* Stall Owner Identity Banner */}
                {isStallOwner && (
                    <div className="mb-6 p-4 rounded-xl glass-panel flex items-center gap-3"
                        style={{ border: '1px solid rgba(74,222,128,0.35)', background: 'rgba(21,128,61,0.12)' }}>
                        <span className="text-2xl">🏪</span>
                        <div>
                            <div className="font-bold" style={{ color: '#4ade80' }}>Logged in as Stall Owner</div>
                            <div className="text-xs" style={{ color: 'var(--color-cream-muted)' }}>{adminUser?.email} — Data is scoped to your stall only.</div>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex space-x-2 mb-8 pb-2" style={{ borderBottom: '1px solid rgba(192,88,0,0.3)' }}>
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className="px-4 py-2 rounded-t-lg font-medium capitalize transition-colors"
                            style={activeTab === tab
                                ? { background: 'var(--color-primary-dark)', color: 'var(--color-cream)' }
                                : { color: 'var(--color-cream-muted)', background: 'transparent' }
                            }
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Transactions Tab */}
                {activeTab === 'transactions' && (
                    <div className="glass-panel rounded-2xl overflow-hidden animate-fade-in">
                        {loadingTx ? (
                            <div className="p-8 text-center" style={{ color: 'var(--color-cream-muted)' }}>Loading transactions...</div>
                        ) : (
                            <div className="overflow-x-auto w-full">
                                <table className="w-full text-left border-collapse min-w-max">
                                    <thead>
                                        <tr style={{ background: 'rgba(28,15,5,0.7)', borderBottom: '1px solid rgba(192,88,0,0.25)' }}>
                                            {['TID', 'Student', 'Game / Tier', 'Amount', 'Status', 'Date'].map(h => (
                                                <th key={h} className="p-4 text-sm font-semibold" style={{ color: 'var(--color-cream-muted)' }}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions?.data?.map((tx, idx) => {
                                            const statusStyle = STATUS_COLORS[tx.status] || STATUS_COLORS.default;
                                            return (
                                                <tr
                                                    key={tx.id}
                                                    style={{
                                                        borderBottom: '1px solid rgba(192,88,0,0.15)',
                                                        background: idx % 2 === 0 ? 'rgba(28,15,5,0.3)' : 'transparent',
                                                    }}
                                                >
                                                    <td className="p-4 font-mono text-xs" style={{ color: 'var(--color-cream-muted)' }}>
                                                        {tx.id?.substring(0, 8)}…
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="font-medium" style={{ color: 'var(--color-cream)' }}>{tx.profiles?.name || tx.student_id_str || 'Unknown'}</div>
                                                        <div className="text-xs" style={{ color: 'var(--color-primary)' }}>{tx.profiles?.student_id || tx.student_id_str}</div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="text-sm font-medium" style={{ color: 'var(--color-cream)' }}>{tx.games?.name}</div>
                                                        <div className="text-xs" style={{ color: 'var(--color-cream-muted)' }}>{tx.tiers?.name}</div>
                                                    </td>
                                                    <td className="p-4 font-bold" style={{ color: 'var(--color-primary)' }}>₹{tx.amount_paise / 100}</td>
                                                    <td className="p-4">
                                                        <span className="px-2 py-1 rounded text-xs font-bold" style={{ background: statusStyle.bg, color: statusStyle.color }}>
                                                            {tx.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-xs font-mono" style={{ color: 'var(--color-cream-muted)' }}>
                                                        <div className="flex items-center justify-between">
                                                            <span>{new Date(tx.created_at).toLocaleString()}</span>
                                                            {(tx.status === 'created' || tx.status === 'failed') && (
                                                                <button
                                                                    onClick={() => forceVerifyOrder(tx.id)}
                                                                    disabled={verifyingId === tx.id}
                                                                    className="ml-3 px-2 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider transition-colors disabled:opacity-50"
                                                                    style={{
                                                                        background: 'rgba(192,88,0,0.15)',
                                                                        color: 'var(--color-primary)',
                                                                        border: '1px solid rgba(192,88,0,0.4)',
                                                                    }}
                                                                    onMouseEnter={e => { if (verifyingId !== tx.id) { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(192,88,0,0.4)'; } }}
                                                                    onMouseLeave={e => { if (verifyingId !== tx.id) { e.currentTarget.style.color = 'var(--color-primary)'; e.currentTarget.style.background = 'rgba(192,88,0,0.15)'; } }}
                                                                >
                                                                    {verifyingId === tx.id ? '...' : 'Sync'}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {(!transactions?.data || transactions.data.length === 0) && (
                                            <tr>
                                                <td colSpan="6" className="p-8 text-center" style={{ color: 'var(--color-cream-muted)' }}>No transactions found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>

                                {/* Pagination info */}
                                {transactions?.count > 0 && (
                                    <div className="px-4 py-3 text-xs border-t" style={{ borderColor: 'rgba(192,88,0,0.2)', color: 'var(--color-cream-muted)' }}>
                                        Showing {transactions.data?.length} of {transactions.count} transactions
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Revenue Tab */}
                {activeTab === 'revenue' && (
                    <div className="animate-fade-in space-y-6">
                        {loadingRev ? (
                            <div className="p-8 glass-panel rounded-2xl text-center" style={{ color: 'var(--color-cream-muted)' }}>Loading revenue stats...</div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                                    <div className="glass-panel p-6 rounded-2xl" style={{ border: '1px solid rgba(192,88,0,0.35)' }}>
                                        <h3 className="text-sm font-bold uppercase mb-2" style={{ color: 'var(--color-cream-muted)' }}>Total Collected</h3>
                                        <div className="text-4xl font-black" style={{ color: 'var(--color-cream)' }}>₹{(revenue?.total_collected_paise || 0) / 100}</div>
                                    </div>
                                    <div className="glass-panel p-6 rounded-2xl" style={{ border: '1px solid rgba(192,88,0,0.35)' }}>
                                        <h3 className="text-sm font-bold uppercase mb-2" style={{ color: 'var(--color-cream-muted)' }}>Organizer Share</h3>
                                        <div className="text-4xl font-black" style={{ color: 'var(--color-primary)' }}>₹{(revenue?.organizer_total_paise || 0) / 100}</div>
                                    </div>
                                    <div className="glass-panel p-6 rounded-2xl sm:col-span-2 lg:col-span-1" style={{ border: '1px solid rgba(192,88,0,0.35)' }}>
                                        <h3 className="text-sm font-bold uppercase mb-2" style={{ color: 'var(--color-cream-muted)' }}>Stall Owner Share</h3>
                                        <div className="text-4xl font-black" style={{ color: '#4ade80' }}>
                                            ₹{((revenue?.total_collected_paise || 0) - (revenue?.organizer_total_paise || 0)) / 100}
                                        </div>
                                    </div>
                                </div>

                                <h2 className="text-xl font-bold mt-10 mb-4" style={{ color: 'var(--color-cream)' }}>Stall Performance</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {revenue?.per_stall?.map(stall => (
                                        <div key={stall.stall_id} className="glass-panel p-5 rounded-xl flex justify-between items-center" style={{ border: '1px solid rgba(192,88,0,0.2)' }}>
                                            <div>
                                                <h4 className="font-bold text-lg" style={{ color: 'var(--color-cream)' }}>{stall.stall_name}</h4>
                                                <p className="text-sm" style={{ color: 'var(--color-cream-muted)' }}>{stall.transaction_count} transactions</p>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-xl font-black" style={{ color: '#4ade80' }}>₹{(stall.total_paise || 0) / 100}</div>
                                                <div className="text-xs" style={{ color: 'var(--color-cream-muted)' }}>Total generated</div>
                                            </div>
                                        </div>
                                    ))}
                                    {(!revenue?.per_stall || revenue.per_stall.length === 0) && (
                                        <div className="col-span-full text-center p-8 glass-panel rounded-xl" style={{ color: 'var(--color-cream-muted)' }}>
                                            No revenue data available yet.
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
