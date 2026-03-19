import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../store/useAuth';

const STATUS_COLORS = {
    captured: { bg: 'rgba(34,197,94,0.15)', color: '#4ade80', label: '✅ Payment Success' },
    paid: { bg: 'rgba(34,197,94,0.15)', color: '#4ade80', label: '✅ Payment Success' },
    failed: { bg: 'rgba(239,68,68,0.15)', color: '#f87171', label: '❌ Payment Failed' },
    default: { bg: 'rgba(234,179,8,0.15)', color: '#facc15', label: '⏳ Pending' },
};

const InputField = ({ label, type = 'text', value, onChange, placeholder, required }) => (
    <div>
        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
            {label}{required && <span style={{ color: '#f87171' }}> *</span>}
        </label>
        <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className="w-full rounded-xl px-4 py-3 focus:outline-none transition-all"
            style={{
                background: 'rgba(28,15,5,0.8)',
                border: '1px solid rgba(192,88,0,0.4)',
                color: 'var(--color-cream)',
            }}
            onFocus={e => e.target.style.border = '1px solid rgba(192,88,0,0.9)'}
            onBlur={e => e.target.style.border = '1px solid rgba(192,88,0,0.4)'}
        />
    </div>
);

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('transactions');
    const [txPage, setTxPage] = useState(1);
    const queryClient = useQueryClient();
    const [verifyingId, setVerifyingId] = useState(null);
    const { student: adminUser } = useAuth();
    const isStallOwner = adminUser?.role === 'stall_owner';
    const canManage = adminUser?.role === 'admin' || adminUser?.role === 'superadmin';
    const isSuperAdmin = adminUser?.role === 'superadmin';

    // --- Setup form state ---
    const [stallForm, setStallForm] = useState({ name: '', description: '', owner_name: '', owner_contact: '' });
    const [ownerForm, setOwnerForm] = useState({ email: '', password: '', stall_id: '' });
    const [adminForm, setAdminForm] = useState({ email: '', password: '' });
    const [houseForm, setHouseForm] = useState(null); // null until loaded from API
    const [setupMsg, setSetupMsg] = useState(null);

    const forceVerifyOrder = async (orderId) => {
        try {
            setVerifyingId(orderId);
            const { data } = await api.post(`/admin/force-verify/${orderId}`);
            alert(data.message || 'Successfully manually synced from Razorpay.');
            queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
            queryClient.invalidateQueries({ queryKey: ['admin-revenue'] });
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to force verify order.');
        } finally {
            setVerifyingId(null);
        }
    };

    const { data: transactions, isLoading: loadingTx } = useQuery({
        queryKey: ['admin-transactions', txPage],
        queryFn: async () => {
            const { data } = await api.get(`/admin/transactions?page=${txPage}&limit=50`);
            return data;
        },
        enabled: activeTab === 'transactions',
        refetchInterval: 5000, // Poll every 5 seconds for live updates
    });

    const { data: revenue, isLoading: loadingRev } = useQuery({
        queryKey: ['admin-revenue'],
        queryFn: async () => {
            const { data } = await api.get('/admin/revenue');
            return data;
        },
        enabled: activeTab === 'revenue',
        refetchInterval: 7000, // Poll every 7 seconds for live revenue updates
    });

    const { data: stallsList, isLoading: loadingStalls } = useQuery({
        queryKey: ['admin-stalls'],
        queryFn: async () => {
            const { data } = await api.get('/admin/stalls');
            return data;
        },
        enabled: activeTab === 'setup' && canManage,
    });

    // Create stall mutation
    const createStallMutation = useMutation({
        mutationFn: async (body) => {
            const { data } = await api.post('/admin/stalls', body);
            return data;
        },
        onSuccess: (data) => {
            setSetupMsg({ type: 'success', text: `Stall "${data.name}" created successfully!` });
            setStallForm({ name: '', description: '', owner_name: '', owner_contact: '' });
            queryClient.invalidateQueries({ queryKey: ['admin-stalls'] });
        },
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to create stall.' }),
    });

    // Create stall owner mutation
    const createOwnerMutation = useMutation({
        mutationFn: async (body) => {
            const { data } = await api.post('/admin/stall-owners', body);
            return data;
        },
        onSuccess: (data) => {
            setSetupMsg({ type: 'success', text: data.message });
            setOwnerForm({ email: '', password: '', stall_id: '' });
        },
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to create owner account.' }),
    });

    // Create admin mutation (superadmin only)
    const createAdminMutation = useMutation({
        mutationFn: async (body) => {
            const { data } = await api.post('/admin/accounts', body);
            return data;
        },
        onSuccess: (data) => {
            setSetupMsg({ type: 'success', text: data.message });
            setAdminForm({ email: '', password: '' });
            queryClient.invalidateQueries({ queryKey: ['admin-accounts-list'] });
        },
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to create admin account.' }),
    });


    const toggleStallMutation = useMutation({
        mutationFn: async ({ stallId, currentStatus }) => {
            const { data } = await api.put(`/admin/stalls/${stallId}`, { is_active: !currentStatus });
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-stalls'] }),
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to update stall status.' }),
    });

    // Delete admin mutation (superadmin only)
    const deleteAdminMutation = useMutation({
        mutationFn: async (adminId) => {
            const { data } = await api.delete(`/admin/accounts/${adminId}`);
            return data;
        },
        onSuccess: () => {
            setSetupMsg({ type: 'success', text: 'Admin account deleted.' });
            queryClient.invalidateQueries({ queryKey: ['admin-accounts-list'] });
        },
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to delete admin account.' }),
    });

    const { data: adminsList } = useQuery({
        queryKey: ['admin-accounts-list'],
        queryFn: async () => {
            const { data } = await api.get('/admin/accounts');
            return data;
        },
        enabled: activeTab === 'setup' && isSuperAdmin,
    });

    const handleCreateStall = (e) => {
        e.preventDefault();
        setSetupMsg(null);
        const body = { ...stallForm };
        if (!body.owner_contact) delete body.owner_contact;
        createStallMutation.mutate(body);
    };

    const handleCreateOwner = (e) => {
        e.preventDefault();
        setSetupMsg(null);
        createOwnerMutation.mutate(ownerForm);
    };

    const handleCreateAdmin = (e) => {
        e.preventDefault();
        setSetupMsg(null);
        createAdminMutation.mutate(adminForm);
    };


    const handleDeleteAdmin = (adminId, email) => {
        if (!confirm(`Delete account for "${email}"? They will lose access immediately.`)) return;
        setSetupMsg(null);
        deleteAdminMutation.mutate(adminId);
    };

    // --- GAMES MANAGEMENT (Admin/Superadmin only) ---
    const [gameForm, setGameForm] = useState({ stall_id: '', name: '', description: '' });

    const createGameMutation = useMutation({
        mutationFn: async (body) => {
            const { data } = await api.post('/admin/games', body);
            return data;
        },
        onSuccess: (data) => {
            setSetupMsg({ type: 'success', text: `Game "${data.name}" created successfully!` });
            setGameForm({ stall_id: '', name: '', description: '' });
            queryClient.invalidateQueries({ queryKey: ['admin-stalls'] });
        },
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to create game.' }),
    });

    const toggleGameMutation = useMutation({
        mutationFn: async ({ gameId, currentStatus }) => {
            const { data } = await api.put(`/admin/games/${gameId}`, { is_active: !currentStatus });
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-stalls'] }),
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to update game status.' }),
    });


    const handleCreateGame = (e) => {
        e.preventDefault();
        setSetupMsg(null);
        const body = { ...gameForm };
        if (!body.description) delete body.description;
        createGameMutation.mutate(body);
    };


    // --- TIERS MANAGEMENT (Admin/Superadmin only) ---
    const [tierForm, setTierForm] = useState({ stall_id: '', game_id: '', name: '', tries: '', price_inr: '', description: '' });

    // Derive available games based on selected stall in the Tier form
    const availableGamesForTier =
        tierForm.stall_id && stallsList
            ? stallsList.find((s) => s.id === tierForm.stall_id)?.games || []
            : [];

    const createTierMutation = useMutation({
        mutationFn: async (body) => {
            const { data } = await api.post('/admin/tiers', body);
            return data;
        },
        onSuccess: (data) => {
            setSetupMsg({ type: 'success', text: `Tier "${data.name}" created successfully!` });
            setTierForm(prev => ({ ...prev, name: '', tries: '', price_inr: '', description: '' }));
            queryClient.invalidateQueries({ queryKey: ['admin-stalls'] });
        },
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to create tier.' }),
    });

    const toggleTierMutation = useMutation({
        mutationFn: async ({ tierId, currentStatus }) => {
            const { data } = await api.put(`/admin/tiers/${tierId}`, { is_active: !currentStatus });
            return data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-stalls'] }),
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to update tier status.' }),
    });


    const handleCreateTier = (e) => {
        e.preventDefault();
        setSetupMsg(null);
        const body = {
            game_id: tierForm.game_id,
            name: tierForm.name,
            tries: parseInt(tierForm.tries, 10),
            price_paise: parseInt(tierForm.price_inr, 10) * 100,
        };
        if (tierForm.description) body.description = tierForm.description;
        createTierMutation.mutate(body);
    };


    // House config query (loaded once when entering Setup tab)
    const { data: houseConfigData } = useQuery({
        queryKey: ['house-config'],
        queryFn: async () => {
            const { data } = await api.get('/admin/house-config');
            return data;
        },
        enabled: activeTab === 'setup' && isSuperAdmin,
    });

    // Sync houseForm from API data using useEffect to avoid render-body side effects
    useEffect(() => {
        if (houseConfigData) {
            setHouseForm(prev => prev ?? houseConfigData.map(h => ({ ...h })));
        }
    }, [houseConfigData]);

    const updateHouseMutation = useMutation({
        mutationFn: async (houses) => {
            const { data } = await api.put('/admin/house-config', { houses });
            return data;
        },
        onSuccess: (data) => {
            setSetupMsg({ type: 'success', text: data.message });
            queryClient.invalidateQueries({ queryKey: ['house-config'] });
        },
        onError: (err) => setSetupMsg({ type: 'error', text: err.response?.data?.error || 'Failed to update houses.' }),
    });

    const handleUpdateHouses = (e) => {
        e.preventDefault();
        if (!houseForm) return;
        setSetupMsg(null);
        updateHouseMutation.mutate(houseForm.map((h, i) => ({
            house_index: i,
            name: h.name,
        })));
    };

    useEffect(() => {
        document.title = isStallOwner
            ? 'Abhivyakti: Stall Owner Dashboard'
            : 'Abhivyakti: Admin Dashboard';
    }, [isStallOwner]);

    const tabs = isStallOwner ? ['transactions', 'revenue'] : ['transactions', 'revenue', 'setup'];

    return (
        <div className="min-h-screen w-full pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 mt-6 md:mt-8">
                <h1 className="font-circus text-2xl md:text-3xl mb-2" style={{ color: 'var(--color-cream)' }}>
                    {isStallOwner ? 'Stall Owner Dashboard' : 'Admin Dashboard'}
                </h1>

                {/* Stall Owner Identity Banner */}
                {isStallOwner && (
                    <div className="mb-6 p-4 rounded-xl glass-panel flex items-center gap-3"
                        style={{ border: '1px solid rgba(74,222,128,0.35)', background: 'rgba(21,128,61,0.12)' }}>
                        <span className="text-2xl">🏪</span>
                        <div>
                            <div className="font-bold" style={{ color: '#4ade80' }}>Logged in as Stall Owner</div>
                            <div className="text-xs" style={{ color: 'var(--color-cream-muted)' }}>{adminUser?.email} - Data is scoped to your stall only.</div>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex overflow-x-auto gap-2 mb-6 md:mb-8 mt-4 pb-2 scrollbar-hide" style={{ borderBottom: '1px solid rgba(192,88,0,0.3)' }}>
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => { setActiveTab(tab); setSetupMsg(null); }}
                            className="px-3 sm:px-4 py-2 rounded-t-lg font-medium capitalize transition-colors whitespace-nowrap text-sm flex-shrink-0"
                            style={activeTab === tab
                                ? { background: 'var(--color-primary-dark)', color: 'var(--color-cream)' }
                                : { color: 'var(--color-cream-muted)', background: 'transparent' }
                            }
                        >
                            {tab === 'setup' ? '⚙️ Setup' : tab}
                        </button>
                    ))}
                </div>

                {/* Transactions Tab */}
                {activeTab === 'transactions' && (
                    <div className="glass-panel rounded-xl md:rounded-2xl overflow-hidden animate-fade-in">
                        {loadingTx ? (
                            <div className="p-6 md:p-8 text-center" style={{ color: 'var(--color-cream-muted)' }}>Loading transactions...</div>
                        ) : (
                            <div className="w-full">
                                {/* === MOBILE: Card Layout (hidden on sm+) === */}
                                <div className="sm:hidden divide-y" style={{ borderColor: 'rgba(192,88,0,0.15)' }}>
                                    {transactions?.data?.length === 0 && (
                                        <div className="p-8 text-center" style={{ color: 'var(--color-cream-muted)' }}>No transactions found</div>
                                    )}
                                    {transactions?.data?.map((tx) => {
                                        const statusStyle = STATUS_COLORS[tx.status] || STATUS_COLORS.default;
                                        const isSuccess = tx.status === 'paid' || tx.status === 'captured';
                                        const shortId = isSuccess && tx.payments?.[0]?.razorpay_payment_id 
                                            ? tx.payments[0].razorpay_payment_id.slice(-6).toUpperCase() 
                                            : null;
                                        const displayId = shortId || tx.id?.substring(0, 8).toUpperCase();
                                        return (
                                            <div key={tx.id} className="p-4 space-y-3" style={{
                                                borderBottom: '1px solid rgba(192,88,0,0.15)',
                                                background: isSuccess ? 'rgba(21,128,61,0.12)' : 'transparent',
                                                borderLeft: isSuccess ? '3px solid rgba(74,222,128,0.5)' : '3px solid transparent',
                                            }}>
                                                {/* Row 1: Student + Status */}
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <div className="font-semibold text-sm" style={{ color: 'var(--color-cream)' }}>
                                                            {tx.profiles?.name || tx.student_id_str || 'Unknown'}
                                                        </div>
                                                        <div className="text-xs mt-0.5" style={{ color: 'var(--color-primary)' }}>
                                                            {tx.profiles?.student_id || tx.student_id_str}
                                                        </div>
                                                        {shortId ? (
                                                            <div className="mt-2.5 inline-block px-3 py-1.5 rounded-lg border-2 border-dashed" style={{ borderColor: 'rgba(74,222,128,0.5)', background: 'rgba(74,222,128,0.1)' }}>
                                                                <div className="text-[9px] uppercase font-bold tracking-widest mb-0.5" style={{ color: '#4ade80' }}>Ticket Code</div>
                                                                <div className="text-xl lg:text-2xl font-black font-mono tracking-widest" style={{ color: '#4ade80', textShadow: '0 0 10px rgba(74,222,128,0.3)' }}>
                                                                    {shortId}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="text-[10px] font-mono mt-1 tracking-wider opacity-60" style={{ color: 'var(--color-primary)' }}>
                                                                ID-{displayId}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className="px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap flex-shrink-0"
                                                        style={{ background: statusStyle.bg, color: statusStyle.color }}>
                                                        {statusStyle.label}
                                                    </span>
                                                </div>
                                                {/* Row 2: Game + Tier */}
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <div className="text-sm font-medium" style={{ color: 'var(--color-cream)' }}>{tx.games?.name || 'Deleted Game'}</div>
                                                        <div className="text-xs" style={{ color: 'var(--color-cream-muted)' }}>{tx.tiers?.name || 'Deleted Tier'}</div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="font-black text-lg" style={{ color: 'var(--color-primary)' }}>₹{tx.amount_paise / 100}</div>
                                                        <div className="text-[10px] font-mono mt-0.5" style={{ color: 'rgba(253,251,212,0.4)' }}>
                                                            {new Date(tx.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                                                        </div>
                                                        <div className="text-[10px] font-mono" style={{ color: 'rgba(253,251,212,0.4)' }}>
                                                            {new Date(tx.created_at).toLocaleDateString('en-GB')}
                                                        </div>
                                                    </div>
                                                </div>
                                                {/* Row 3: Recheck (only for pending/failed) */}
                                                {(tx.status === 'created' || tx.status === 'failed') && (
                                                    <button
                                                        onClick={() => forceVerifyOrder(tx.id)}
                                                        disabled={verifyingId === tx.id}
                                                        className="w-full py-2 rounded-xl text-xs font-bold tracking-wide transition-all disabled:opacity-50 active:scale-95"
                                                        style={{
                                                            background: 'rgba(192,88,0,0.15)',
                                                            color: 'var(--color-primary)',
                                                            border: '1px solid rgba(192,88,0,0.4)',
                                                        }}
                                                    >
                                                        {verifyingId === tx.id ? 'Checking...' : '🔄 Recheck Payment'}
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* === DESKTOP: Table Layout (hidden on mobile) === */}
                                <div className="hidden sm:block overflow-x-auto -webkit-overflow-scrolling-touch">
                                    <table className="w-full text-left border-collapse" style={{ minWidth: '560px' }}>
                                        <thead>
                                            <tr style={{ background: 'rgba(28,15,5,0.7)', borderBottom: '1px solid rgba(192,88,0,0.25)' }}>
                                                {['Order / Recheck', 'Student', 'Game / Tier', 'Amount', 'Status', 'Date'].map(h => (
                                                    <th key={h} className="p-2 sm:p-4 text-xs sm:text-sm font-semibold whitespace-nowrap" style={{ color: 'var(--color-cream-muted)' }}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {transactions?.data?.map((tx, idx) => {
                                                const statusStyle = STATUS_COLORS[tx.status] || STATUS_COLORS.default;
                                                const isSuccess = tx.status === 'paid' || tx.status === 'captured';
                                                const shortId = isSuccess && tx.payments?.[0]?.razorpay_payment_id 
                                                    ? tx.payments[0].razorpay_payment_id.slice(-6).toUpperCase() 
                                                    : null;
                                                const displayId = shortId || tx.id?.substring(0, 8).toUpperCase();
                                                return (
                                                    <tr
                                                        key={tx.id}
                                                        style={{
                                                            borderBottom: '1px solid rgba(192,88,0,0.15)',
                                                            background: isSuccess
                                                                ? 'rgba(21,128,61,0.12)'
                                                                : idx % 2 === 0 ? 'rgba(28,15,5,0.3)' : 'transparent',
                                                        }}
                                                    >
                                                        <td className="p-2 sm:p-4 font-mono text-xs whitespace-nowrap align-middle" style={{ color: 'var(--color-cream-muted)' }}>
                                                            <div className="flex flex-col items-start gap-2">
                                                                {shortId ? (
                                                                    <div className="px-3 py-1.5 rounded-lg border-2 border-dashed text-center" style={{ borderColor: 'rgba(74,222,128,0.5)', background: 'rgba(74,222,128,0.1)' }}>
                                                                        <div className="text-[9px] uppercase font-bold tracking-widest mb-0.5" style={{ color: '#4ade80' }}>Ticket Code</div>
                                                                        <div className="text-xl font-black tracking-widest" style={{ color: '#4ade80', textShadow: '0 0 10px rgba(74,222,128,0.3)' }}>{shortId}</div>
                                                                    </div>
                                                                ) : (
                                                                    <span className="opacity-60">ID-{displayId}…</span>
                                                                )}
                                                                {(tx.status === 'created' || tx.status === 'failed') && (
                                                                    <button
                                                                        onClick={() => forceVerifyOrder(tx.id)}
                                                                        disabled={verifyingId === tx.id}
                                                                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider transition-colors disabled:opacity-50"
                                                                        style={{
                                                                            background: 'rgba(192,88,0,0.15)',
                                                                            color: 'var(--color-primary)',
                                                                            border: '1px solid rgba(192,88,0,0.4)',
                                                                        }}
                                                                        onMouseEnter={e => { if (verifyingId !== tx.id) { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(192,88,0,0.4)'; } }}
                                                                        onMouseLeave={e => { if (verifyingId !== tx.id) { e.currentTarget.style.color = 'var(--color-primary)'; e.currentTarget.style.background = 'rgba(192,88,0,0.15)'; } }}
                                                                    >
                                                                        {verifyingId === tx.id ? 'Checking...' : '🔄 Recheck'}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="p-2 sm:p-4">
                                                            <div className="font-medium text-xs sm:text-sm whitespace-nowrap" style={{ color: 'var(--color-cream)' }}>{tx.profiles?.name || tx.student_id_str || 'Unknown'}</div>
                                                            <div className="text-xs" style={{ color: 'var(--color-primary)' }}>{tx.profiles?.student_id || tx.student_id_str}</div>
                                                        </td>
                                                        <td className="p-2 sm:p-4">
                                                            <div className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: 'var(--color-cream)' }}>{tx.games?.name || 'Deleted Game'}</div>
                                                            <div className="text-xs" style={{ color: 'var(--color-cream-muted)' }}>{tx.tiers?.name || 'Deleted Tier'}</div>
                                                        </td>
                                                        <td className="p-2 sm:p-4 font-bold whitespace-nowrap text-xs sm:text-sm" style={{ color: 'var(--color-primary)' }}>₹{tx.amount_paise / 100}</td>
                                                        <td className="p-2 sm:p-4">
                                                            <span className="px-2 py-1 rounded text-xs font-bold" style={{ background: statusStyle.bg, color: statusStyle.color }}>
                                                                {statusStyle.label}
                                                            </span>
                                                        </td>
                                                        <td className="p-2 sm:p-4 text-xs font-mono whitespace-nowrap align-middle" style={{ color: 'var(--color-cream-muted)' }}>
                                                            <div>{new Date(tx.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</div>
                                                            <div className="opacity-60">{new Date(tx.created_at).toLocaleDateString('en-GB')}</div>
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
                                </div>

                                {/* Pagination Controls */}
                                {transactions?.count > 0 && (
                                    <div className="flex items-center justify-between px-4 py-3 border-t" style={{ borderColor: 'rgba(192,88,0,0.2)' }}>
                                        <div className="text-xs" style={{ color: 'var(--color-cream-muted)' }}>
                                            Showing page {transactions.page} • {transactions.data?.length} of {transactions.count} transactions
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setTxPage(old => Math.max(old - 1, 1))}
                                                disabled={txPage === 1}
                                                className="px-3 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 transition-all hover:bg-opacity-80 active:scale-95"
                                                style={{ background: 'rgba(192,88,0,0.15)', color: 'var(--color-primary)' }}
                                            >
                                                Previous
                                            </button>
                                            <button
                                                onClick={() => {
                                                    const hasMore = txPage * (transactions?.limit || 50) < transactions.count;
                                                    if (hasMore) setTxPage(old => old + 1);
                                                }}
                                                disabled={txPage * (transactions?.limit || 50) >= (transactions?.count || 0)}
                                                className="px-3 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 transition-all hover:bg-opacity-80 active:scale-95"
                                                style={{ background: 'rgba(192,88,0,0.15)', color: 'var(--color-primary)' }}
                                            >
                                                Next
                                            </button>
                                        </div>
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
                                {/* Total Collected — hidden from stall owners, only admin/superadmin see the combined platform total */}
                                {!isStallOwner && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                                        <div className="glass-panel p-4 sm:p-6 rounded-xl sm:rounded-2xl" style={{ border: '1px solid rgba(192,88,0,0.35)' }}>
                                            <h3 className="text-xs sm:text-sm font-bold uppercase mb-1 sm:mb-2" style={{ color: 'var(--color-cream-muted)' }}>Total Collected (All Stalls)</h3>
                                            <div className="text-xl sm:text-4xl font-black" style={{ color: 'var(--color-cream)' }}>₹{(revenue?.total_collected_paise || 0) / 100}</div>
                                        </div>
                                    </div>
                                )}

                                <h2 className="text-lg sm:text-xl font-bold mt-6 sm:mt-8 mb-3 sm:mb-4" style={{ color: 'var(--color-cream)' }}>
                                    {isStallOwner ? 'Your Stall Performance' : 'Stall Performance'}
                                </h2>
                                <div className="space-y-6">
                                    {revenue?.per_stall?.map(stall => (
                                        <div key={stall.stall_id} className="glass-panel p-3 sm:p-5 rounded-xl" style={{ border: '1px solid rgba(192,88,0,0.3)' }}>
                                            {/* Stall Header */}
                                            <div className="flex justify-between items-start mb-3 pb-3 border-b" style={{ borderColor: 'rgba(192,88,0,0.2)' }}>
                                                <div className="flex-1 min-w-0 mr-3">
                                                    <h4 className="font-bold text-base sm:text-xl truncate" style={{ color: 'var(--color-cream)' }}>🎪 {stall.stall_name || 'Deleted Stall'}</h4>
                                                    <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--color-cream-muted)' }}>{stall.transaction_count} transactions</p>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                    <div className="text-xl sm:text-2xl font-black" style={{ color: '#4ade80' }}>₹{(stall.total_paise || 0) / 100}</div>
                                                    <div className="text-[10px] sm:text-xs" style={{ color: 'var(--color-cream-muted)' }}>Stall Revenue</div>
                                                </div>
                                            </div>

                                            {/* Games List */}
                                            {stall.games && stall.games.length > 0 ? (
                                                <div className="space-y-3">
                                                    {stall.games.map(game => (
                                                        <div key={game.game_id} className="rounded-lg p-2.5 sm:p-3" style={{ background: 'rgba(28,15,5,0.4)', border: '1px solid rgba(56,189,248,0.2)' }}>
                                                            {/* Game Header */}
                                                            <div className="flex justify-between items-start gap-2 mb-2">
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="font-semibold text-sm sm:text-base truncate" style={{ color: 'var(--color-cream)' }}>🎯 {game.game_name || 'Deleted Game'}</div>
                                                                    <span className="inline-block mt-0.5 text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(56,189,248,0.15)', color: '#38bdf8' }}>{game.transaction_count} transactions</span>
                                                                </div>
                                                                <div className="font-bold text-base sm:text-lg flex-shrink-0" style={{ color: '#4ade80' }}>₹{(game.total_paise || 0) / 100}</div>
                                                            </div>

                                                            {/* Tiers List */}
                                                            {game.tiers && game.tiers.length > 0 ? (
                                                                <div className="mt-1.5 space-y-1.5">
                                                                    {game.tiers.map(tier => (
                                                                        <div key={tier.tier_id} className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md" style={{ background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.2)' }}>
                                                                            <div className="flex items-center gap-1 min-w-0 flex-1">
                                                                                <span className="text-sm truncate" style={{ color: 'var(--color-cream-muted)' }}>🎟️ {tier.tier_name || 'Deleted Tier'}</span>
                                                                                <span className="text-[10px] opacity-50 flex-shrink-0">({tier.transaction_count})</span>
                                                                            </div>
                                                                            <span className="font-semibold text-sm flex-shrink-0" style={{ color: 'var(--color-cream)' }}>₹{(tier.total_paise || 0) / 100}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <div className="text-xs italic" style={{ color: 'var(--color-cream-muted)' }}>No tier data.</div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-sm italic text-center py-2" style={{ color: 'var(--color-cream-muted)' }}>No games data available.</div>
                                            )}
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

                {/* Setup Tab - Superadmin/Admin only */}
                {activeTab === 'setup' && canManage && (
                    <div className="animate-fade-in space-y-10">

                        {/* Feedback Message */}
                        {setupMsg && (
                            <div className="p-4 rounded-xl text-sm font-medium"
                                style={{
                                    background: setupMsg.type === 'success' ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                                    border: `1px solid ${setupMsg.type === 'success' ? 'rgba(74,222,128,0.4)' : 'rgba(239,68,68,0.4)'}`,
                                    color: setupMsg.type === 'success' ? '#4ade80' : '#f87171',
                                }}>
                                {setupMsg.text}
                            </div>
                        )}

                        {/* Read Instructions Banner */}
                        <button
                            onClick={() => navigate('/admin/instructions')}
                            className="w-full flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl transition-all active:scale-[0.98]"
                            style={{ background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.3)', color: '#38bdf8' }}
                        >
                            <div className="flex items-center gap-3">
                                <span className="text-xl">📖</span>
                                <div className="text-left">
                                    <div className="font-bold text-sm sm:text-base">Read Instructions</div>
                                    <div className="text-xs opacity-60">Feature guide & things to avoid — tailored to your role</div>
                                </div>
                            </div>
                            <span className="text-lg opacity-60">→</span>
                        </button>

                        {/* Section 1: Create New Stall */}
                        {isSuperAdmin && (
                            <div className="glass-panel p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl lg:rounded-3xl" style={{ border: '1px solid rgba(192,88,0,0.25)' }}>
                                <h2 className="font-circus text-xl sm:text-2xl mb-1" style={{ color: 'var(--color-cream)' }}>➕ Create New Stall</h2>
                                <p className="text-xs sm:text-sm mb-4 sm:mb-6" style={{ color: 'var(--color-cream-muted)' }}>
                                    Add a new game stall that will appear on the student homepage.
                                </p>
                                <form onSubmit={handleCreateStall} className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                                    <InputField label="Stall Name" value={stallForm.name} onChange={e => setStallForm(s => ({ ...s, name: e.target.value }))} placeholder="e.g. Ring Toss Arena" required />
                                    <InputField label="Owner Name" value={stallForm.owner_name} onChange={e => setStallForm(s => ({ ...s, owner_name: e.target.value }))} placeholder="e.g. Rahul Sharma" required />
                                    <div className="md:col-span-2">
                                        <InputField label="Description" value={stallForm.description} onChange={e => setStallForm(s => ({ ...s, description: e.target.value }))} placeholder="Short description of the stall" />
                                    </div>
                                    <InputField label="Owner Contact (optional)" value={stallForm.owner_contact} onChange={e => setStallForm(s => ({ ...s, owner_contact: e.target.value }))} placeholder="+91 98765 43210" />
                                    <div className="md:col-span-2 flex justify-end mt-2">
                                        <button
                                            type="submit"
                                            disabled={createStallMutation.isPending}
                                            className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base"
                                            style={{ background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-primary))', color: 'var(--color-cream)' }}
                                        >
                                            {createStallMutation.isPending ? 'Creating...' : 'Create Stall'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Section 2.1: Manage Games */}
                        <div className="glass-panel p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl lg:rounded-3xl" style={{ border: '1px solid rgba(56,189,248,0.25)' }}>
                            <h2 className="font-circus text-xl sm:text-2xl mb-1" style={{ color: 'var(--color-cream)' }}>🎯 Manage Games</h2>
                            <p className="text-xs sm:text-sm mb-4 sm:mb-6" style={{ color: 'var(--color-cream-muted)' }}>
                                Create new games for a stall. Games contain playable tiers.
                            </p>

                            {loadingStalls ? (
                                <div style={{ color: 'var(--color-cream-muted)' }}>Loading...</div>
                            ) : !stallsList?.length ? (
                                <div className="p-3 sm:p-4 rounded-lg sm:rounded-xl text-xs sm:text-sm" style={{ background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)', color: '#facc15' }}>
                                    ⚠️ Create a stall first.
                                </div>
                            ) : (
                                <form onSubmit={handleCreateGame} className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs sm:text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                                            Select Stall <span style={{ color: '#f87171' }}>*</span>
                                        </label>
                                        <select
                                            value={gameForm.stall_id}
                                            onChange={e => setGameForm(s => ({ ...s, stall_id: e.target.value }))}
                                            required
                                            className="w-full rounded-lg sm:rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 focus:outline-none transition-all text-sm sm:text-base"
                                            style={{
                                                background: 'rgba(28,15,5,0.8)',
                                                border: '1px solid rgba(56,189,248,0.4)',
                                                color: gameForm.stall_id ? 'var(--color-cream)' : 'var(--color-cream-muted)',
                                            }}
                                        >
                                            <option value="">-- Select Stall --</option>
                                            {stallsList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                    <InputField label="Game Name" value={gameForm.name} onChange={e => setGameForm(s => ({ ...s, name: e.target.value }))} placeholder="e.g. Balloon Dart" required />
                                    <div className="md:col-span-2">
                                        <InputField label="Description (optional)" value={gameForm.description} onChange={e => setGameForm(s => ({ ...s, description: e.target.value }))} placeholder="Game rules..." />
                                    </div>
                                    <div className="md:col-span-2 flex justify-end mt-2">
                                        <button
                                            type="submit"
                                            disabled={createGameMutation.isPending}
                                            className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base"
                                            style={{ background: 'rgba(56,189,248,0.15)', border: '1px solid rgba(56,189,248,0.4)', color: '#38bdf8' }}
                                        >
                                            {createGameMutation.isPending ? 'Creating...' : 'Create Game'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* List Games */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg" style={{ color: 'var(--color-cream)' }}>Existing Games</h3>
                                {stallsList?.map(stall => stall.games?.length > 0 && (
                                    <div key={stall.id} className="mb-4">
                                        <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-primary)' }}>{stall.name}</div>
                                        <div className="space-y-2">
                                            {stall.games.map(g => (
                                                <div key={g.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl"
                                                    style={{ background: 'rgba(28,15,5,0.4)', border: '1px solid rgba(56,189,248,0.15)' }}>
                                                    <div>
                                                        <div className="font-semibold" style={{ color: 'var(--color-cream)' }}>{g.name}</div>
                                                        <div className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--color-cream-muted)' }}>{g.id}</div>
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-3 sm:mt-0">
                                                        <button
                                                            onClick={() => toggleGameMutation.mutate({ gameId: g.id, currentStatus: g.is_active !== false })}
                                                            disabled={toggleGameMutation.isPending}
                                                            className="text-xs px-3 py-1 rounded-lg font-bold transition-colors disabled:opacity-50"
                                                            style={{
                                                                background: g.is_active !== false ? 'rgba(34,197,94,0.15)' : 'rgba(234,179,8,0.15)',
                                                                color: g.is_active !== false ? '#4ade80' : '#facc15',
                                                                border: `1px solid ${g.is_active !== false ? 'rgba(34,197,94,0.3)' : 'rgba(234,179,8,0.3)'}`
                                                            }}>
                                                            {g.is_active !== false ? '✓ Active — click to disable' : '✗ Disabled — click to enable'}
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Section 2.2: Manage Tiers */}
                        <div className="glass-panel p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl lg:rounded-3xl" style={{ border: '1px solid rgba(236,72,153,0.25)' }}>
                            <h2 className="font-circus text-xl sm:text-2xl mb-1" style={{ color: 'var(--color-cream)' }}>🎟️ Manage Tiers</h2>
                            <p className="text-xs sm:text-sm mb-4 sm:mb-6" style={{ color: 'var(--color-cream-muted)' }}>
                                Add pricing tiers to your games.
                            </p>

                            {loadingStalls ? (
                                <div style={{ color: 'var(--color-cream-muted)' }}>Loading...</div>
                            ) : !stallsList?.some(s => s.games?.length > 0) ? (
                                <div className="p-3 sm:p-4 rounded-lg sm:rounded-xl text-xs sm:text-sm" style={{ background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)', color: '#facc15' }}>
                                    ⚠️ Create a game first.
                                </div>
                            ) : (
                                <form onSubmit={handleCreateTier} className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                                    <div className="md:col-span-1">
                                        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                                            Select Stall <span style={{ color: '#f87171' }}>*</span>
                                        </label>
                                        <select
                                            value={tierForm.stall_id}
                                            onChange={e => setTierForm(s => ({ ...s, stall_id: e.target.value, game_id: '' }))}
                                            required
                                            className="w-full rounded-xl px-4 py-3 focus:outline-none transition-all"
                                            style={{ background: 'rgba(28,15,5,0.8)', border: '1px solid rgba(236,72,153,0.4)', color: tierForm.stall_id ? 'var(--color-cream)' : 'var(--color-cream-muted)' }}
                                        >
                                            <option value="">-- Stall --</option>
                                            {stallsList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                                            Select Game <span style={{ color: '#f87171' }}>*</span>
                                        </label>
                                        <select
                                            value={tierForm.game_id}
                                            onChange={e => setTierForm(s => ({ ...s, game_id: e.target.value }))}
                                            required disabled={!tierForm.stall_id}
                                            className="w-full rounded-xl px-4 py-3 focus:outline-none transition-all disabled:opacity-50"
                                            style={{ background: 'rgba(28,15,5,0.8)', border: '1px solid rgba(236,72,153,0.4)', color: tierForm.game_id ? 'var(--color-cream)' : 'var(--color-cream-muted)' }}
                                        >
                                            <option value="">-- Game --</option>
                                            {availableGamesForTier.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                                        </select>
                                    </div>
                                    <InputField label="Tier Name" value={tierForm.name} onChange={e => setTierForm(s => ({ ...s, name: e.target.value }))} placeholder="e.g. Silver Pack" required />
                                    <div className="grid grid-cols-2 gap-4 md:col-span-1">
                                        <InputField label="Tries" type="number" value={tierForm.tries} onChange={e => setTierForm(s => ({ ...s, tries: e.target.value }))} placeholder="3" required />
                                        <InputField label="Price (₹)" type="number" value={tierForm.price_inr} onChange={e => setTierForm(s => ({ ...s, price_inr: e.target.value }))} placeholder="50" required />
                                    </div>
                                    <div className="md:col-span-2 flex justify-end">
                                        <button type="submit" disabled={createTierMutation.isPending} className="px-8 py-3 rounded-xl font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed" style={{ background: 'rgba(236,72,153,0.15)', border: '1px solid rgba(236,72,153,0.4)', color: '#ec4899' }}>
                                            {createTierMutation.isPending ? 'Creating...' : 'Create Tier'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* List Tiers */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg" style={{ color: 'var(--color-cream)' }}>Existing Tiers</h3>
                                {stallsList?.map(stall => stall.games?.map(game => game.tiers?.length > 0 && (
                                    <div key={game.id} className="mb-4">
                                        <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#ec4899' }}>{stall.name} / {game.name}</div>
                                        <div className="space-y-2">
                                            {game.tiers.map(t => (
                                                <div key={t.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl"
                                                    style={{ background: 'rgba(28,15,5,0.4)', border: '1px solid rgba(236,72,153,0.15)' }}>
                                                    <div>
                                                        <div className="font-semibold" style={{ color: 'var(--color-cream)' }}>{t.name} <span className="opacity-60 font-normal">({t.tries} tries, ₹{t.price_paise / 100})</span></div>
                                                        <div className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--color-cream-muted)' }}>{t.id}</div>
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-3 sm:mt-0">
                                                        <button
                                                            onClick={() => toggleTierMutation.mutate({ tierId: t.id, currentStatus: t.is_active !== false })}
                                                            disabled={toggleTierMutation.isPending}
                                                            className="text-xs px-3 py-1 rounded-lg font-bold transition-colors disabled:opacity-50"
                                                            style={{
                                                                background: t.is_active !== false ? 'rgba(34,197,94,0.15)' : 'rgba(234,179,8,0.15)',
                                                                color: t.is_active !== false ? '#4ade80' : '#facc15',
                                                                border: `1px solid ${t.is_active !== false ? 'rgba(34,197,94,0.3)' : 'rgba(234,179,8,0.3)'}`
                                                            }}>
                                                            {t.is_active !== false ? '✓ Active — click to disable' : '✗ Disabled — click to enable'}
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )))}
                            </div>
                        </div>

                        {isSuperAdmin && (
                            <div className="glass-panel p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl lg:rounded-3xl" style={{ border: '1px solid rgba(74,222,128,0.2)' }}>
                                <h2 className="font-circus text-xl sm:text-2xl mb-1" style={{ color: 'var(--color-cream)' }}>🔑 Create Stall Owner Login</h2>
                                <p className="text-xs sm:text-sm mb-4 sm:mb-6" style={{ color: 'var(--color-cream-muted)' }}>
                                    Assign an email + password login to a specific stall. The owner can then log in at <span className="font-mono text-xs px-1 py-0.5 rounded" style={{ background: 'rgba(192,88,0,0.2)', color: 'var(--color-primary)' }}>/admin/login</span> to view their stall's data.
                                </p>

                                {loadingStalls ? (
                                    <div style={{ color: 'var(--color-cream-muted)' }}>Loading stalls...</div>
                                ) : !stallsList?.length ? (
                                    <div className="p-3 sm:p-4 rounded-lg sm:rounded-xl text-xs sm:text-sm" style={{ background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)', color: '#facc15' }}>
                                        ⚠️ No stalls created yet. Create a stall above before setting up an owner account.
                                    </div>
                                ) : (
                                    <form onSubmit={handleCreateOwner} className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                                        <div className="md:col-span-2">
                                            <label className="block text-xs sm:text-sm font-medium mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                                                Assign to Stall <span style={{ color: '#f87171' }}>*</span>
                                            </label>
                                            <select
                                                value={ownerForm.stall_id}
                                                onChange={e => setOwnerForm(s => ({ ...s, stall_id: e.target.value }))}
                                                required
                                                className="w-full rounded-lg sm:rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 focus:outline-none transition-all text-sm sm:text-base"
                                                style={{
                                                    background: 'rgba(28,15,5,0.8)',
                                                    border: '1px solid rgba(192,88,0,0.4)',
                                                    color: ownerForm.stall_id ? 'var(--color-cream)' : 'var(--color-cream-muted)',
                                                }}
                                            >
                                                <option value="">-- Select a Stall --</option>
                                                {stallsList.map(s => (
                                                    <option key={s.id} value={s.id}>{s.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <InputField label="Owner Email" type="email" value={ownerForm.email} onChange={e => setOwnerForm(s => ({ ...s, email: e.target.value }))} placeholder="owner@stallname.com" required />
                                        <InputField label="Password" type="password" value={ownerForm.password} onChange={e => setOwnerForm(s => ({ ...s, password: e.target.value }))} placeholder="Min. 8 characters" required />
                                        <div className="md:col-span-2 flex justify-end mt-2">
                                            <button
                                                type="submit"
                                                disabled={createOwnerMutation.isPending}
                                                className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base"
                                                style={{ background: 'rgba(34,197,94,0.2)', border: '1px solid rgba(74,222,128,0.4)', color: '#4ade80' }}
                                            >
                                                {createOwnerMutation.isPending ? 'Creating Account...' : 'Create Owner Account'}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        )}

                        {/* Section 3: Create Admin Account - Superadmin only */}
                        {isSuperAdmin && (
                            <div className="glass-panel p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl lg:rounded-3xl" style={{ border: '1px solid rgba(147,51,234,0.25)' }}>
                                <h2 className="font-circus text-xl sm:text-2xl mb-1" style={{ color: 'var(--color-cream)' }}>🛡️ Create Admin Account</h2>
                                <p className="text-xs sm:text-sm mb-4 sm:mb-6" style={{ color: 'var(--color-cream-muted)' }}>
                                    Create a secondary admin account. Admins can view all transactions and revenue but cannot create stalls or accounts.
                                </p>
                                <form onSubmit={handleCreateAdmin} className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                                    <InputField label="Admin Email" type="email" value={adminForm.email} onChange={e => setAdminForm(s => ({ ...s, email: e.target.value }))} placeholder="admin2@abhivyaktifest.in" required />
                                    <InputField label="Password" type="password" value={adminForm.password} onChange={e => setAdminForm(s => ({ ...s, password: e.target.value }))} placeholder="Min. 8 characters" required />
                                    <div className="md:col-span-2 flex justify-end mt-2">
                                        <button
                                            type="submit"
                                            disabled={createAdminMutation.isPending}
                                            className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base"
                                            style={{ background: 'rgba(147,51,234,0.2)', border: '1px solid rgba(167,139,250,0.4)', color: '#c4b5fd' }}
                                        >
                                            {createAdminMutation.isPending ? 'Creating...' : 'Create Admin Account'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Section 4: Existing Stalls List */}
                        <div className="glass-panel p-6 rounded-2xl" style={{ border: '1px solid rgba(192,88,0,0.2)' }}>
                            <h2 className="font-circus text-xl mb-4" style={{ color: 'var(--color-cream)' }}>📋 Existing Stalls</h2>
                            {loadingStalls ? (
                                <div style={{ color: 'var(--color-cream-muted)' }}>Loading...</div>
                            ) : stallsList?.length ? (
                                <div className="space-y-3">
                                    {stallsList.map(s => (
                                        <div key={s.id} className="flex items-center justify-between p-4 rounded-xl"
                                            style={{ background: 'rgba(28,15,5,0.4)', border: '1px solid rgba(192,88,0,0.15)' }}>
                                            <div>
                                                <div className="font-semibold" style={{ color: 'var(--color-cream)' }}>{s.name}</div>
                                                <div className="text-xs font-mono mt-0.5" style={{ color: 'var(--color-cream-muted)' }}>{s.id}</div>
                                            </div>
                                            <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                                                {isSuperAdmin && (
                                                    <button
                                                        onClick={() => toggleStallMutation.mutate({ stallId: s.id, currentStatus: s.is_active !== false })}
                                                        disabled={toggleStallMutation.isPending}
                                                        className="text-xs px-3 py-1 rounded-lg font-bold transition-colors disabled:opacity-50"
                                                        style={{
                                                            background: s.is_active !== false ? 'rgba(34,197,94,0.15)' : 'rgba(234,179,8,0.15)',
                                                            color: s.is_active !== false ? '#4ade80' : '#facc15',
                                                            border: `1px solid ${s.is_active !== false ? 'rgba(34,197,94,0.3)' : 'rgba(234,179,8,0.3)'}`
                                                        }}
                                                    >
                                                        {s.is_active !== false ? '✓ Active — click to disable' : '✗ Disabled — click to enable'}
                                                    </button>
                                                )}
                                                {!isSuperAdmin && (
                                                    <span className="text-xs px-2 py-1 rounded font-medium"
                                                        style={{
                                                            background: s.is_active !== false ? 'rgba(34,197,94,0.15)' : 'rgba(234,179,8,0.15)',
                                                            color: s.is_active !== false ? '#4ade80' : '#facc15',
                                                            border: `1px solid ${s.is_active !== false ? 'rgba(34,197,94,0.3)' : 'rgba(234,179,8,0.3)'}`
                                                        }}
                                                    >
                                                        {s.is_active !== false ? 'Active' : 'Inactive'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-6" style={{ color: 'var(--color-cream-muted)' }}>No stalls yet.</div>
                            )}
                        </div>

                        {/* Section 5: Edit House Names - Superadmin only */}
                        {isSuperAdmin && (
                            <div className="glass-panel p-6 rounded-2xl" style={{ border: '1px solid rgba(250,204,21,0.25)' }}>
                                <h2 className="font-circus text-xl mb-1" style={{ color: 'var(--color-cream)' }}>🏠 Edit House Names</h2>
                                <p className="text-sm mb-5" style={{ color: 'var(--color-cream-muted)' }}>
                                    Customise the names and emojis for all 4 houses. Changes appear immediately across the site.
                                </p>
                                {!houseForm ? (
                                    <div style={{ color: 'var(--color-cream-muted)' }}>Loading house config...</div>
                                ) : (
                                    <form onSubmit={handleUpdateHouses}>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                                            {houseForm.map((h, i) => (
                                                <div key={i} className="flex items-center gap-3 p-4 rounded-xl"
                                                    style={{ background: 'rgba(28,15,5,0.4)', border: '1px solid rgba(250,204,21,0.15)' }}>
                                                    <div className="flex-1">
                                                        <label className="text-xs block mb-1" style={{ color: 'var(--color-cream-muted)' }}>
                                                            House {i} Name
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={h.name}
                                                            onChange={e => setHouseForm(prev => {
                                                                const next = [...prev];
                                                                next[i] = { ...next[i], name: e.target.value };
                                                                return next;
                                                            })}
                                                            required
                                                            maxLength={30}
                                                            className="w-full rounded-lg px-3 py-2 text-sm"
                                                            style={{ background: 'rgba(28,15,5,0.6)', border: '1px solid rgba(250,204,21,0.25)', color: 'var(--color-cream)' }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={updateHouseMutation.isPending}
                                                className="px-8 py-3 rounded-xl font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                                style={{ background: 'rgba(250,204,21,0.15)', border: '1px solid rgba(250,204,21,0.4)', color: '#fde047' }}
                                            >
                                                {updateHouseMutation.isPending ? 'Saving...' : 'Save House Names'}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        )}

                        {/* Section 6: Manage Admin & Stall Owner Accounts - Superadmin only */}

                        {isSuperAdmin && (
                            <div className="glass-panel p-6 rounded-2xl" style={{ border: '1px solid rgba(239,68,68,0.2)' }}>
                                <h2 className="font-circus text-xl mb-4" style={{ color: 'var(--color-cream)' }}>🗑️ Manage Accounts</h2>
                                {!adminsList?.length ? (
                                    <div className="text-center py-4" style={{ color: 'var(--color-cream-muted)' }}>No admin or stall owner accounts yet.</div>
                                ) : (
                                    <div className="space-y-3">
                                        {adminsList.map(a => (
                                            <div key={a.id} className="flex items-center justify-between p-4 rounded-xl"
                                                style={{ background: 'rgba(28,15,5,0.4)', border: '1px solid rgba(239,68,68,0.1)' }}>
                                                <div>
                                                    <div className="font-medium" style={{ color: 'var(--color-cream)' }}>{a.email}</div>
                                                    <div className="text-xs mt-0.5">
                                                        <span className="px-2 py-0.5 rounded font-bold"
                                                            style={{
                                                                background: a.role === 'stall_owner' ? 'rgba(34,197,94,0.15)' : 'rgba(147,51,234,0.15)',
                                                                color: a.role === 'stall_owner' ? '#4ade80' : '#c4b5fd'
                                                            }}>
                                                            {a.role}
                                                        </span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteAdmin(a.id, a.email)}
                                                    disabled={deleteAdminMutation.isPending}
                                                    className="px-3 py-1 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                                                    style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#f87171' }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
