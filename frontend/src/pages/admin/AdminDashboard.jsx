import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('transactions'); // transactions, stalls, revenue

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

    return (
        <div className="min-h-screen w-full pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                <h1 className="text-3xl font-bold mb-8 text-white">Admin Dashboard</h1>

                <div className="flex space-x-2 mb-8 border-b border-gray-700 pb-2">
                    {['transactions', 'revenue'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-t-lg font-medium capitalize transition-colors ${activeTab === tab
                                    ? 'bg-purple-600 text-white'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Transactions Tab */}
                {activeTab === 'transactions' && (
                    <div className="glass-panel rounded-2xl overflow-hidden animate-fade-in">
                        {loadingTx ? (
                            <div className="p-8 text-center text-gray-400">Loading transactions...</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-black/50 border-b border-gray-700">
                                            <th className="p-4 text-gray-300 font-semibold">TID</th>
                                            <th className="p-4 text-gray-300 font-semibold">Student</th>
                                            <th className="p-4 text-gray-300 font-semibold">Game / Tier</th>
                                            <th className="p-4 text-gray-300 font-semibold">Amount</th>
                                            <th className="p-4 text-gray-300 font-semibold">Status</th>
                                            <th className="p-4 text-gray-300 font-semibold">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions?.map((tx, idx) => (
                                            <tr key={tx.id} className={`border-b border-gray-800 hover:bg-white/5 transition-colors ${idx % 2 === 0 ? 'bg-black/20' : ''}`}>
                                                <td className="p-4 font-mono text-xs text-gray-400">{tx.id.substring(0, 8)}</td>
                                                <td className="p-4">
                                                    <div className="font-medium text-white">{tx.profiles?.name || 'Unknown'}</div>
                                                    <div className="text-xs text-purple-400">{tx.profiles?.student_id}</div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="text-sm font-medium">{tx.tiers?.games?.name}</div>
                                                    <div className="text-xs text-gray-400">{tx.tiers?.name}</div>
                                                </td>
                                                <td className="p-4 text-orange-400 font-bold">₹{tx.amount_paise / 100}</td>
                                                <td className="p-4">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${tx.status === 'captured' ? 'bg-green-500/20 text-green-400' :
                                                            tx.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                                                                'bg-yellow-500/20 text-yellow-400'
                                                        }`}>
                                                        {tx.status}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-xs text-gray-400">
                                                    {new Date(tx.created_at).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                        {(!transactions || transactions.length === 0) && (
                                            <tr>
                                                <td colSpan="6" className="p-8 text-center text-gray-500">No transactions found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* Revenue Tab */}
                {activeTab === 'revenue' && (
                    <div className="animate-fade-in space-y-6">
                        {loadingRev ? (
                            <div className="p-8 glass-panel rounded-2xl text-center text-gray-400">Loading revenue stats...</div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <div className="glass-panel p-6 rounded-2xl border-purple-500/30 border">
                                        <h3 className="text-gray-400 text-sm font-bold uppercase mb-2">Total Platform Revenue</h3>
                                        <div className="text-4xl font-black text-white">₹{revenue?.total_revenue_paise / 100 || 0}</div>
                                    </div>
                                    <div className="glass-panel p-6 rounded-2xl border-orange-500/30 border">
                                        <h3 className="text-gray-400 text-sm font-bold uppercase mb-2">Organizer Share</h3>
                                        <div className="text-4xl font-black text-orange-400">₹{revenue?.total_organizer_share_paise / 100 || 0}</div>
                                    </div>
                                    <div className="glass-panel p-6 rounded-2xl border-green-500/30 border">
                                        <h3 className="text-gray-400 text-sm font-bold uppercase mb-2">Stall Owners Share</h3>
                                        <div className="text-4xl font-black text-green-400">₹{revenue?.total_stall_owner_share_paise / 100 || 0}</div>
                                    </div>
                                    <div className="glass-panel p-6 rounded-2xl border-blue-500/30 border">
                                        <h3 className="text-gray-400 text-sm font-bold uppercase mb-2">Total Points Awarded</h3>
                                        <div className="text-3xl font-black text-blue-400 pt-1">{revenue?.total_points_awarded || 0} pts</div>
                                    </div>
                                </div>

                                <h2 className="text-xl font-bold mt-10 mb-4 text-white">Stall Performance</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {revenue?.stall_breakdown?.map(stall => (
                                        <div key={stall.stall_id} className="glass-panel p-5 rounded-xl flex justify-between items-center">
                                            <div>
                                                <h4 className="font-bold text-lg">{stall.stall_name}</h4>
                                                <p className="text-sm text-gray-400">{stall.transaction_count} transactions</p>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-xl font-black text-green-400">₹{stall.total_paise / 100}</div>
                                                <div className="text-xs text-gray-500">Total generated</div>
                                            </div>
                                        </div>
                                    ))}
                                    {(!revenue?.stall_breakdown || revenue.stall_breakdown.length === 0) && (
                                        <div className="col-span-full text-center p-8 text-gray-500 glass-panel rounded-xl">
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
