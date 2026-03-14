import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';

// Middleware
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import stallRoutes from './routes/stallRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { handleRazorpayWebhook } from './controllers/paymentController.js';

const app = express();

// Global Middlewares
app.use(helmet());
app.use(cors({
    origin: (origin, callback) => {
        const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map(o => o.trim());
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

// Route for Razorpay webhook (needs raw body, so place before express.json)
app.post('/api/webhook/razorpay', express.raw({ type: 'application/json' }), handleRazorpayWebhook);

// Global JSON parser for all other routes
app.use(express.json());

// Rate Limiting on API routes
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/stalls', stallRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});

// Global Error Handler
app.use(errorHandler);

const PORT = env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`🚀 Game Stalls Backend running on port ${PORT}`);
    console.log(`Environment: ${env.NODE_ENV}`);
});
