import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../store/useAuth';

export default function PaymentModal({ tier, game, onClose }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { student } = useAuth();
    const [idempotencyKey] = useState(() => crypto.randomUUID());
    const [isPolling, setIsPolling] = useState(false);
    const pollCountRef = useRef(0);
    const pollingTimerRef = useRef(null);
    const currentOrderIdRef = useRef(null);

    const startPolling = (orderId) => {
        if (!orderId) return;
        setIsPolling(true);
        setLoading(true);
        setError('');
        pollCountRef.current = 0;
        
        const poll = async () => {
            if (pollCountRef.current >= 5) {
                // Stop after 15 seconds
                clearInterval(pollingTimerRef.current);
                setIsPolling(false);
                setLoading(false);
                setError('Payment not confirmed yet. It may take a few minutes if money was deducted. Show this screen to the stall owner.');
                return;
            }
            
            try {
                pollCountRef.current += 1;
                const { data } = await api.get(`/payments/status/${orderId}`);
                if (data.status === 'paid' && data.receipt) {
                    clearInterval(pollingTimerRef.current);
                    setIsPolling(false);
                    navigate('/receipt', { state: { receipt: data.receipt } });
                }
            } catch (err) {
                // Ignore single poll errors, let it retry
            }
        };

        pollingTimerRef.current = setInterval(poll, 3000);
        poll();
    };

    useEffect(() => {
        return () => {
            if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
        };
    }, []);

    useEffect(() => {
        const loadScript = () => {
            if (document.getElementById('razorpay-sdk')) return;
            const script = document.createElement('script');
            script.id = 'razorpay-sdk';
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            document.body.appendChild(script);
        };
        loadScript();
    }, []);

    const handlePayment = async () => {
        try {
            setLoading(true);
            setError('');

            const { data: orderData } = await api.post('/payments/create-order', {
                tier_id: tier.id,
                idempotency_key: idempotencyKey
            });
            currentOrderIdRef.current = orderData.razorpay_order_id;

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: orderData.amount_paise,
                currency: orderData.currency,
                name: import.meta.env.VITE_APP_NAME,
                description: `${game.name} - ${tier.name}`,
                order_id: orderData.razorpay_order_id,
                handler: async function (response) {
                    try {
                        setLoading(true);
                        const { data: verifyData } = await api.post('/payments/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        });
                        if (verifyData.success) {
                            navigate('/receipt', { state: { receipt: verifyData.receipt } });
                        }
                    } catch (err) {
                        // Fallback to polling instead of immediately failing
                        startPolling(currentOrderIdRef.current);
                    }
                },
                prefill: { name: student?.name || '', email: student?.email || '' },
                theme: { color: '#C05800' },
                display: {
                    hide: [{ method: 'paylater' }]
                },
                config: {
                    display: {
                        blocks: {
                            upi: {
                                name: "Pay via UPI",
                                instruments: [
                                    {
                                        method: "upi"
                                    }
                                ]
                            }
                        },
                        sequence: ["block.upi"],
                        preferences: {
                            show_default_blocks: true,
                        },
                    },
                },
                modal: {
                    ondismiss: function () { setError('Payment window was closed by the user. Transaction cancelled.'); setLoading(false); }
                }
            };

            const rzp1 = new window.Razorpay(options);
            rzp1.on('payment.failed', function (response) {
                if (response.error.reason === 'payment_cancelled') {
                    setError('Payment window was closed by the user. Transaction cancelled.');
                    setLoading(false);
                } else {
                    // Start polling instead of immediately failing
                    startPolling(currentOrderIdRef.current);
                }
            });
            rzp1.open();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to initiate payment');
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 animate-fade-in" style={{ background: 'rgba(28,15,5,0.85)', backdropFilter: 'blur(8px)' }}>
            <div className="glass-panel w-full max-w-md rounded-2xl md:rounded-3xl p-6 md:p-8 relative shadow-2xl max-h-[95vh] overflow-y-auto">

                {!loading && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 transition-colors text-xl leading-none"
                        style={{ color: 'var(--color-cream-muted)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--color-cream)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--color-cream-muted)'}
                    >
                        ✕
                    </button>
                )}

                <div className="text-center mb-6">
                    <h2 className="font-circus text-2xl mb-2" style={{ color: 'var(--color-cream)' }}>Confirm Payment</h2>
                    <p className="font-medium" style={{ color: 'var(--color-primary)' }}>{game.name}</p>
                </div>

                {error && (
                    <div className="bg-red-900/30 border border-red-500 text-red-200 p-2 md:p-3 rounded-xl mb-4 md:mb-6 text-xs md:text-sm text-center">
                        {error}
                    </div>
                )}

                <div className="rounded-xl md:rounded-2xl p-4 md:p-6 mb-6" style={{ background: 'rgba(28,15,5,0.6)' }}>
                    <div className="flex justify-between items-center mb-2 md:mb-3">
                        <span style={{ color: 'var(--color-cream-muted)' }}>Tier Selected</span>
                        <span className="font-bold" style={{ color: 'var(--color-cream)' }}>{tier.name}</span>
                    </div>
                    <div className="flex justify-between items-center mb-3">
                        <span style={{ color: 'var(--color-cream-muted)' }}>Tries</span>
                        <span className="font-bold" style={{ color: 'var(--color-cream)' }}>{tier.tries}</span>
                    </div>
                    <hr style={{ borderColor: 'rgba(192,88,0,0.3)', margin: '16px 0' }} />
                    <div className="flex justify-between items-center">
                        <span style={{ color: 'var(--color-cream-muted)' }}>Total Amount</span>
                        <span
                            className="text-3xl font-black text-transparent bg-clip-text"
                            style={{ backgroundImage: 'linear-gradient(to right, #C05800, #FDFBD4)', WebkitBackgroundClip: 'text' }}
                        >
                            ₹{tier.price_paise / 100}
                        </span>
                    </div>
                </div>

                <button
                    onClick={handlePayment}
                    disabled={loading || isPolling}
                    className="w-full font-bold py-4 px-4 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-70 disabled:cursor-wait flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #713600, #C05800)', color: 'var(--color-cream)' }}
                >
                    {isPolling ? (
                        <>
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Verifying Payment Status...
                        </>
                    ) : loading ? (
                        <>
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                        </>
                    ) : 'Pay Securely with Razorpay'}
                </button>

                <p className="text-center text-xs mt-4" style={{ color: 'var(--color-cream-muted)' }}>
                    By continuing, you agree to our terms and conditions.
                </p>

                {/* Advisory note for payment failures */}
                <div className="mt-4 p-3 rounded-xl text-xs text-center" style={{ background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)', color: '#fbbf24' }}>
                    ⚠️ If money was deducted from your account but the payment didn't go through, don't worry — <strong>show this screen to the stall owner</strong>. They can check and verify the payment from their end.
                </div>
            </div>
        </div>
    );
}
