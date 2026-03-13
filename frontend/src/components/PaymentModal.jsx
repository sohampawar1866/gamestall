import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../store/useAuth';

export default function PaymentModal({ tier, game, onClose }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [step, setStep] = useState('confirm'); // confirm -> processing
    const navigate = useNavigate();
    const { student } = useAuth();

    // Idempotency key per modal instance
    const [idempotencyKey] = useState(() => crypto.randomUUID());

    useEffect(() => {
        // Load Razorpay script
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
            setStep('processing');

            // 1. Create order
            const { data: orderData } = await api.post('/payments/create-order', {
                tier_id: tier.id,
                idempotency_key: idempotencyKey
            });

            // 2. Open Razorpay Checkout
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: orderData.amount_paise,
                currency: orderData.currency,
                name: import.meta.env.VITE_APP_NAME,
                description: `${game.name} - ${tier.name}`,
                order_id: orderData.razorpay_order_id,
                handler: async function (response) {
                    try {
                        // 3. Verify payment on success
                        setLoading(true);
                        const { data: verifyData } = await api.post('/payments/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        });

                        if (verifyData.success) {
                            // Navigate to receipt
                            navigate('/receipt', { state: { receipt: verifyData.receipt } });
                        }
                    } catch (err) {
                        setError(err.response?.data?.error || 'Payment verification failed');
                        setStep('confirm');
                        setLoading(false);
                    }
                },
                prefill: {
                    name: student?.name || '',
                    email: student?.email || '',
                },
                theme: {
                    color: '#9d4edd'
                },
                modal: {
                    ondismiss: function () {
                        setLoading(false);
                        setStep('confirm');
                    }
                }
            };

            const rzp1 = new window.Razorpay(options);

            rzp1.on('payment.failed', function (response) {
                setError(response.error.description);
                setStep('confirm');
                setLoading(false);
            });

            rzp1.open();

        } catch (err) {
            setError(err.response?.data?.error || 'Failed to initiate payment');
            setStep('confirm');
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="glass-panel w-full max-w-md rounded-3xl p-8 relative shadow-2xl shadow-purple-900/50">

                {/* Close Button */}
                {!loading && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                )}

                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Confirm Payment</h2>
                    <p className="text-purple-300 font-medium">{game.name}</p>
                </div>

                {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded-xl mb-6 text-sm text-center">
                        {error}
                    </div>
                )}

                <div className="bg-black/40 rounded-2xl p-6 mb-6">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-gray-400">Tier Selected</span>
                        <span className="font-bold text-white">{tier.name}</span>
                    </div>
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-gray-400">Tries</span>
                        <span className="font-bold text-white">{tier.tries}</span>
                    </div>
                    <hr className="border-purple-500/30 my-4" />
                    <div className="flex justify-between items-center">
                        <span className="text-gray-300">Total Amount</span>
                        <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300">
                            ₹{tier.price_paise / 100}
                        </span>
                    </div>
                </div>

                <button
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-500 hover:to-orange-400 text-white font-bold py-4 px-4 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-70 disabled:cursor-wait flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                        </>
                    ) : (
                        'Pay Securely with Razorpay'
                    )}
                </button>

                <p className="text-center text-xs text-gray-500 mt-4">
                    By continuing, you agree to our terms and conditions.
                </p>
            </div>
        </div>
    );
}
