const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const history = require('connect-history-api-fallback');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const xss = require('xss-clean');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
app.set('trust proxy', 1);

const APP_VERSION = '1.1.3-ready';

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "blob:", "https://api.qrserver.com"],
            connectSrc: ["'self'", "http://localhost:3000", "http://127.0.0.1:3000", "https://api.brevo.com", "https://backend-dm-z3bi.onrender.com"]
        }
    }
}));

// --- Middlewares ---
// CORS Configuration
const allowedOrigins = [
    'http://localhost:5173', 
    'http://127.0.0.1:5173', 
    'http://localhost:3000', 
    'http://127.0.0.1:3000',
    'https://backend-dm-z3bi.onrender.com'
];

if (process.env.FRONTEND_URL) {
    allowedOrigins.push(process.env.FRONTEND_URL);
}

// Allow local development, configured origins, and onrender.com subdomains
const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || 
            process.env.NODE_ENV !== 'production' || 
            allowedOrigins.indexOf(origin) !== -1 || 
            origin.includes('localhost') || 
            origin.includes('127.0.0.1') || 
            origin.endsWith('.onrender.com')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '10kb' })); // Limit body size to 10kb
app.use(hpp()); // Prevent HTTP Parameter Pollution
app.use(xss()); // Sanitize user input (XSS)
app.use(morgan('dev'));

// --- Rate Limiting ---
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: { message: 'Trop de requêtes, veuillez réessayer plus tard.' }
});

app.use('/api/', globalLimiter);

// --- Auth Rate Limiting (Stricter) ---
const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 requests per hour
    message: { message: 'Trop de tentatives de connexion, veuillez réessayer dans une heure.' }
});

app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);
app.use('/api/otp', authLimiter);

// --- API Routes ---
try {
    const authRoutes = require('./routes/auth');
    const participantRoutes = require('./routes/participants');
    const adminRoutes = require('./routes/admin');

    app.use('/api', authRoutes);
    app.use('/api', participantRoutes);
    app.use('/api/admin', adminRoutes);
    
    console.log('[BOOT] API routes loaded successfully.');
} catch (err) {
    console.error('[BOOT] FATAL: Failed to load API routes:', err.message);
}

// --- Health check ---
app.get('/health', (req, res) => {
    res.json({ status: 'ok', version: APP_VERSION, timestamp: new Date().toISOString() });
});

// --- Static Files & SPA Routing ---
// Using __dirname to ensure paths are correct regardless of where the process is started
const publicDir = path.join(__dirname, '../public');
const indexPath = path.join(publicDir, 'index.html');

app.use(history({
    verbose: false,
    rewrites: [ { from: /^\/api\/.*$/, to: (context) => context.parsedUrl.pathname } ]
}));

app.use(express.static(publicDir));

// Fallback for SPA routing - serve index.html for any GET request that isn't an API call or a static file
app.get('*', (req, res) => {
    if (req.method === 'GET' && !req.url.startsWith('/api')) {
        if (fs.existsSync(indexPath)) {
            return res.sendFile(indexPath);
        } else {
            console.warn(`[WARN] index.html not found at ${indexPath}`);
        }
    }
    res.status(404).json({ error: 'Endpoint not found' });
});

// --- Cron Jobs ---
const cron = require('node-cron');
const { sendEncouragementToStaff } = require('./utils/reminders');

// Envoi automatique de la note d'encouragement et briefing au Staff ASEGUIM le matin du Sommet (Vendredi 27 Novembre 2026 à 08h00)
// Syntaxe: min heure jourDuMois mois jourSemaine
cron.schedule('0 8 27 11 *', () => {
    console.log('[CRON] Déclenchement de la note d\'encouragement officielle au staff...');
    sendEncouragementToStaff();
}, {
    timezone: "Africa/Casablanca"
});

// --- Server Startup (Declared ONCE at the end) ---
const { autoSeedAdmin } = require('./utils/seedAdmin');
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`[BOOT] Server is running on port ${PORT}`);
    console.log(`[BOOT] Version: ${APP_VERSION}`);
    autoSeedAdmin();
});
