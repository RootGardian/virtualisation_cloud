const prisma = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const audit = require('../utils/audit');
const { loginSchema } = require('../utils/validation');
 
const SUPER_ADMIN_EMAILS = ['skdiakhate@bem.sn', 'thiam-19510108@bem.sn'];

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Try Admin first
        let user = await prisma.admin.findUnique({ where: { email } });
        let role = 'admin';

        if (!user) {
            // Try Staff
            user = await prisma.staff.findUnique({ where: { email } });
            role = 'staff';
        }

        if (!user) {
            await audit.log('LOGIN_FAILED', `Tentative de connexion (Email inconnu): ${email}`);
            return res.status(401).json({ message: 'Identifiants invalides' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            await audit.log('LOGIN_FAILED', `Mot de passe incorrect pour: ${email}`);
            return res.status(401).json({ message: 'Identifiants invalides' });
        }

        // --- 2FA CHECK (DÉSACTIVÉ / MIS EN COMMENTAIRE) ---
        /*
        if (user.twoFactorEnabled) {
            const mfaToken = jwt.sign(
                { id: user.id, email: user.email, role, type: 'mfa_pending' },
                process.env.JWT_SECRET,
                { expiresIn: '5m' }
            );
            return res.json({
                requires2FA: true,
                mfaToken,
                email: user.email
            });
        }

        const mfaToken = jwt.sign(
            { id: user.id, email: user.email, role, type: 'mfa_setup_pending' },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );
        return res.json({
            requires2FASetup: true,
            mfaToken,
            email: user.email
        });
        */

        // Tous les administrateurs ont désormais les pleins pouvoirs
        const isActualSuperAdmin = role === 'admin';
 
        const token = jwt.sign(
            { id: user.id, email: user.email, role, isSuperAdmin: isActualSuperAdmin },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        await audit.log('LOGIN_SUCCESS', `Connexion réussie: ${email}`, { role });

        return res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                nom: user.nom || user.name,
                role,
                isSuperAdmin: isActualSuperAdmin,
                requiresPasswordChange: user.requiresPasswordChange
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const userId = req.user.id;
        const role = req.user.role;

        // Fetch fresh user data
        let user;
        if (role === 'admin') {
            user = await prisma.admin.findUnique({ where: { id: userId } });
        } else {
            user = await prisma.staff.findUnique({ where: { id: userId } });
        }

        if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });

        // Check old password
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'L\'ancien mot de passe est incorrect' });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // Update user
        const updateData = {
            password: hashedPassword,
            requiresPasswordChange: false
        };

        if (role === 'admin') {
            await prisma.admin.update({ where: { id: userId }, data: updateData });
        } else {
            await prisma.staff.update({ where: { id: userId }, data: updateData });
        }

        await audit.log('PASSWORD_CHANGED', `Changement de mot de passe réussi pour: ${user.email}`, { role });

        res.json({ message: 'Mot de passe mis à jour avec succès' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ message: 'Erreur lors du changement de mot de passe' });
    }
};

exports.logout = async (req, res) => {
    if (req.user) {
        await audit.log('LOGOUT', 'Déconnexion effectuée', { email: req.user.email, role: req.user.role });
    }
    res.json({ message: 'Déconnexion réussie' });
};
