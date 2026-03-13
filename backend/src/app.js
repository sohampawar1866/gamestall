import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { handleRazorpayWebhook } from './controllers/paymentController.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import stallRoutes from './routes/stallRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

// Security and utility middlewares
app.use(helmet());

// CORS configuration
const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map(o => o.trim());
app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true, // required for cookies
}));

// We need raw payload for Razorpay webhook signature verification, so we mount it BEFORE express.json()
app.post('/api/webhooks/razorpay', express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}), handleRazorpayWebhook);

// Body parsing middleware
app.use(express.json());

// Apply global rate limiter
app.use(apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/stalls', stallRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
