import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

function PolicySection({ title, children }) {
    return (
        <div className="mb-7">
            <h2 className="font-circus text-lg sm:text-xl mb-2" style={{ color: 'var(--color-primary)' }}>{title}</h2>
            <div className="text-sm leading-relaxed space-y-2" style={{ color: 'var(--color-cream-muted)' }}>
                {children}
            </div>
        </div>
    );
}

function PolicyPageShell({ title, subtitle, children }) {
    return (
        <div className="w-full min-h-screen flex flex-col">
            <nav className="w-full glass-panel sticky top-0 z-50" style={{ borderBottom: '1px solid rgba(192,88,0,0.3)' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/" className="font-circus text-base sm:text-xl" style={{ color: 'var(--color-cream)' }}>
                        Abhivyakti <span style={{ color: 'var(--color-primary)' }}>Games</span>
                    </Link>
                    <Link to="/" className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-bold transition-all shadow-md hover:-translate-y-0.5"
                        style={{ background: 'rgba(192,88,0,0.15)', color: 'var(--color-primary)', border: '1px solid rgba(192,88,0,0.3)' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(192,88,0,0.25)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(192,88,0,0.15)'; e.currentTarget.style.color = 'var(--color-primary)'; }}>
                        ← Back to Home
                    </Link>
                </div>
            </nav>
            <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14">
                <h1 className="font-circus text-3xl sm:text-4xl text-gradient mb-2">{title}</h1>
                <p className="text-xs mb-8" style={{ color: 'var(--color-cream-muted)' }}>
                    {subtitle} · Last updated: March 2026
                </p>
                {children}
            </main>
            <Footer />
        </div>
    );
}

export function PrivacyPolicyPage() {
    useEffect(() => { document.title = 'Privacy Policy | Abhivyakti Games'; }, []);
    return (
        <PolicyPageShell title="Privacy Policy" subtitle="game.abhivyaktifest.in">
            <PolicySection title="1. Who We Are">
                <p>This website (<strong style={{ color: 'var(--color-cream)' }}>game.abhivyaktifest.in</strong>) is operated by Abhivyakti Team 2026, IIITN for the purpose of facilitating game stall payments during the event. We are committed to protecting your personal information.</p>
            </PolicySection>
            <PolicySection title="2. Information We Collect">
                <p>We collect the following information when you log in and make a payment:</p>
                <ul className="list-disc list-inside space-y-1 mt-1">
                    <li>Name and email address (via Google Sign-In)</li>
                    <li>Payment transaction details (processed by Razorpay)</li>
                    <li>House assignment and participation data</li>
                </ul>
            </PolicySection>
            <PolicySection title="3. How We Use Your Information">
                <p>Your information is used solely to:</p>
                <ul className="list-disc list-inside space-y-1 mt-1">
                    <li>Process and verify game stall payments</li>
                    <li>Display leaderboards and house standings</li>
                    <li>Generate payment receipts</li>
                </ul>
                <p className="mt-2">We do <strong style={{ color: 'var(--color-cream)' }}>not</strong> sell or share your personal data with any third parties, except Razorpay for payment processing.</p>
            </PolicySection>
            <PolicySection title="4. Payment Data">
                <p>All payment transactions are processed securely by <strong style={{ color: 'var(--color-cream)' }}>Razorpay</strong>. We do not store your card or UPI credentials. Razorpay's privacy policy applies to all payment-related data.</p>
            </PolicySection>
            <PolicySection title="5. Data Retention">
                <p>Transaction and participation records are retained for the duration of the event and a period of 90 days thereafter for dispute resolution purposes.</p>
            </PolicySection>
            <PolicySection title="6. Contact">
                <p>For privacy-related queries, contact us at <a href="mailto:sohampawar1866@gmail.com" style={{ color: 'var(--color-primary)' }}>sohampawar1866@gmail.com</a>.</p>
            </PolicySection>
        </PolicyPageShell>
    );
}

export function TermsPage() {
    useEffect(() => { document.title = 'Terms & Conditions | Abhivyakti Games'; }, []);
    return (
        <PolicyPageShell title="Terms & Conditions" subtitle="game.abhivyaktifest.in">
            <PolicySection title="1. Acceptance of Terms">
                <p>By accessing and using game.abhivyaktifest.in, you accept and agree to be bound by these Terms and Conditions. If you do not agree, please discontinue use of this website.</p>
            </PolicySection>
            <PolicySection title="2. Service Description">
                <p>This platform provides a payment gateway for students and participants to purchase game stall "tries" during Abhivyakti Cultural Fest. Participation earns points that contribute to house standings on the leaderboard.</p>
            </PolicySection>
            <PolicySection title="3. Eligibility">
                <p>This service is intended for participants of Abhivyakti Cultural Fest. You must log in via a valid Google account to use the platform.</p>
            </PolicySection>
            <PolicySection title="4. Payments">
                <ul className="list-disc list-inside space-y-1">
                    <li>All payments are processed securely via Razorpay.</li>
                    <li>Prices are displayed in Indian Rupees (INR) inclusive of all applicable taxes.</li>
                    <li>By completing a payment, you acknowledge that you are purchasing "tries" at a game stall and that the purchase is final.</li>
                </ul>
            </PolicySection>
            <PolicySection title="5. Refunds & Cancellations">
                <p>All sales are final. Please refer to our <Link to="/refund-policy" style={{ color: 'var(--color-primary)' }}>Refund Policy</Link> for full details.</p>
            </PolicySection>
            <PolicySection title="6. Limitation of Liability">
                <p>Abhivyakti Cultural Fest is not liable for any losses arising from use of this platform, including but not limited to payment failures due to network issues or third-party payment processor downtime.</p>
            </PolicySection>
            <PolicySection title="7. Governing Law">
                <p>These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in India.</p>
            </PolicySection>
            <PolicySection title="8. Contact">
                <p>For terms-related queries: <a href="mailto:sohampawar1866@gmail.com" style={{ color: 'var(--color-primary)' }}>sohampawar1866@gmail.com</a>.</p>
            </PolicySection>
        </PolicyPageShell>
    );
}

export function RefundPolicyPage() {
    useEffect(() => { document.title = 'Refund Policy | Abhivyakti Games'; }, []);
    return (
        <PolicyPageShell title="Refund & Cancellation Policy" subtitle="game.abhivyaktifest.in">
            <div className="mb-6 p-4 rounded-xl" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)' }}>
                <p className="text-sm font-semibold" style={{ color: '#f87171' }}>
                    ⚠️ All sales on this platform are strictly non-refundable. Please read carefully before making a payment.
                </p>
            </div>
            <PolicySection title="1. No Refund Policy">
                <p>All purchases made on <strong style={{ color: 'var(--color-cream)' }}>game.abhivyaktifest.in</strong> are <strong style={{ color: 'var(--color-cream)' }}>final and non-refundable</strong>. Once a payment is successfully processed, no refund, exchange, or cancellation will be issued under any circumstances.</p>
            </PolicySection>
            <PolicySection title="2. Nature of the Product">
                <p>Payments made on this platform are for purchasing "tries" at physical game stalls during Abhivyakti Fest. Since these are event-based, time-bound experiences, they cannot be returned or exchanged once a transaction is confirmed.</p>
            </PolicySection>
            <PolicySection title="3. Failed Payments">
                <p>If a payment is deducted from your account but a confirmation receipt is <strong style={{ color: 'var(--color-cream)' }}>not</strong> displayed on the platform, please contact us immediately at <a href="mailto:sohampawar1866@gmail.com" style={{ color: 'var(--color-primary)' }}>sohampawar1866@gmail.com</a> or call <a href="tel:+918087167841" style={{ color: 'var(--color-primary)' }}>+91 80871 67841</a> with your bank transaction reference. Failed/absent payments will be reviewed and resolved on a case-by-case basis.</p>
            </PolicySection>
            <PolicySection title="4. Dispute Resolution">
                <p>For any payment disputes, reach out to us within <strong style={{ color: 'var(--color-cream)' }}>48 hours</strong> of the transaction with your Transaction ID (shown on the receipt page). We will investigate and respond within 2 business days.</p>
            </PolicySection>
            <PolicySection title="5. Contact">
                <p>
                    📞 <a href="tel:+918087167841" style={{ color: 'var(--color-primary)' }}>+91 80871 67841</a>
                    <br />
                    ✉️ <a href="mailto:sohampawar1866@gmail.com" style={{ color: 'var(--color-primary)' }}>sohampawar1866@gmail.com</a>
                </p>
            </PolicySection>
        </PolicyPageShell>
    );
}
