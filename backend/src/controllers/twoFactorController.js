const { authenticator } = require('otplib');
const qrcode = require('qrcode');
const prisma = require('../db');
const audit = require('../utils/audit');
const jwt = require('jsonwebtoken');

// Configure otplib for better reliability
authenticator.options = {
    window: 1, // Accept 1 step before and after (±30s) to handle clock skew
    step: 30
};

/**
 * Step 1: Initial 2FA setup (Generate Secret & QR Code)
 */
exports.setup2FA = async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;
        const email = req.user.email;

        // Generate a 32-character secret for Google Authenticator
        const secret = authenticator.generateSecret(32);

        // Generate the otpauth:// URI
        const otpauth = authenticator.keyuri(email, 'Bem-Dakar 2026', secret);

        // Generate QR code as Data URL
        const qrCodeDataUrl = await qrcode.toDataURL(otpauth);

        // Temporarily store the secret in the user record (not yet enabled)
        if (role === 'admin') {
            await prisma.admin.update({ where: { id: userId }, data: { twoFactorSecret: secret } });
        } else {
            await prisma.staff.update({ where: { id: userId }, data: { twoFactorSecret: secret } });
        }

        res.json({
            secret, // Provided for manual entry
            qrCodeDataUrl
        });
    } catch (error) {
        console.error('2FA Setup error:', error);
        res.status(500).json({ message: 'Erreur lors de la configuration 2FA' });
    }
};

/**
 * Step 2: Verify and Enable 2FA
 */
exports.verifyAndEnable2FA = async (req, res) => {
    try {
        const { code } = req.body;
        const userId = req.user.id;
        const role = req.user.role;

        // Fetch user to get the temporary secret
        const user = role === 'admin'
            ? await prisma.admin.findUnique({ where: { id: userId } })
            : await prisma.staff.findUnique({ where: { id: userId } });

        if (!user || !user.twoFactorSecret) {
            return res.status(400).json({ message: 'Configuration 2FA non initialisée' });
        }

        // --- CRITICAL: VALIDATION ---
        // Ensure code is treated as string to preserve leading zeros
        const isValid = authenticator.check(String(code).replace(/\s/g, ''), user.twoFactorSecret);

        if (!isValid) {
            return res.status(400).json({ message: 'Code invalide ou expiré. Vérifiez l\'heure de votre téléphone.' });
        }

        // Enable 2FA permanently
        if (role === 'admin') {
            await prisma.admin.update({ where: { id: userId }, data: { twoFactorEnabled: true } });
        } else {
            await prisma.staff.update({ where: { id: userId }, data: { twoFactorEnabled: true } });
        }

        await audit.log('2FA_ENABLED', `2FA activée pour: ${user.email}`, { role });

        // Generate a full JWT so the user can continue their session
        const isSuperAdmin = role === 'admin';

        const token = jwt.sign(
            { id: user.id, email: user.email, role, isSuperAdmin },
            process.env.JWT_SECRET,
            { expiresIn: '12h' }
        );

        res.json({
            message: 'Double authentification activée avec succès',
            token,
            user: {
                id: user.id,
                email: user.email,
                nom: user.nom || user.name,
                role,
                isSuperAdmin,
                requiresPasswordChange: user.requiresPasswordChange
            }
        });

    } catch (error) {
        console.error('2FA Enable error:', error);
        res.status(500).json({ message: 'Erreur lors de la validation 2FA' });
    }
};

/**
 * Step 3: Authenticate during Login
 */
exports.authenticate2FA = async (req, res) => {
    try {
        const { code, mfaToken } = req.body;

        // Verify the temporary MFA token
        const decoded = jwt.verify(mfaToken, process.env.JWT_SECRET);
        if (decoded.type !== 'mfa_pending') {
            return res.status(401).json({ message: 'Jeton MFA invalide' });
        }

        // Fetch user
        const user = decoded.role === 'admin'
            ? await prisma.admin.findUnique({ where: { id: decoded.id } })
            : await prisma.staff.findUnique({ where: { id: decoded.id } });

        if (!user || !user.twoFactorSecret) {
            return res.status(400).json({ message: 'Erreur de configuration 2FA' });
        }

        // --- CRITICAL: VALIDATION ---
        const isValid = authenticator.check(String(code).replace(/\s/g, ''), user.twoFactorSecret);

        if (!isValid) {
            return res.status(400).json({ message: 'Code incorrect ou expiré' });
        }

        // Authentication Successful: Generate final JWT
        const isSuperAdmin = decoded.role === 'admin';
        const token = jwt.sign(
            { id: user.id, email: user.email, role: decoded.role, isSuperAdmin },
            process.env.JWT_SECRET,
            { expiresIn: '12h' }
        );

        const userData = {
            id: user.id,
            email: user.email,
            nom: user.nom || user.name,
            role: decoded.role,
            isSuperAdmin,
            requiresPasswordChange: user.requiresPasswordChange
        };

        await audit.log('LOGIN_2FA', 'Connexion 2FA réussie', { email: user.email, role: decoded.role });

        res.json({ token, user: userData });

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Session expirée, veuillez vous reconnecter' });
        }
        console.error('2FA Authentication error:', error);
        res.status(500).json({ message: 'Erreur lors de l\'authentification 2FA' });
    }
};

/**
 * Administrative: Reset 2FA (Super Admin Only)
 */
exports.reset2FA = async (req, res) => {
    try {
        // middleware isAdmin should have already checked superAdmin if restricted at route level
        // but double check here for safety
        if (!req.user.isSuperAdmin) {
            return res.status(403).json({ message: 'Action réservée au Super Admin' });
        }

        const { userId, role } = req.body;

        if (role === 'admin') {
            await prisma.admin.update({
                where: { id: userId },
                data: { twoFactorEnabled: false, twoFactorSecret: null }
            });
        } else {
            await prisma.staff.update({
                where: { id: userId },
                data: { twoFactorEnabled: false, twoFactorSecret: null }
            });
        }

        await audit.log('2FA_RESET', `2FA réinitialisée pour l'utilisateur ${userId}`, { targetRole: role });
        res.json({ message: 'Double authentification réinitialisée' });

    } catch (error) {
        console.error('2FA Reset error:', error);
        res.status(500).json({ message: 'Erreur lors de la réinitialisation' });
    }
};
