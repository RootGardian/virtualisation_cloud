const prisma = require('../db');
const bcrypt = require('bcryptjs');
const { sendConfirmationEmail, sendReminderEmail, sendTeamCredentialsEmail, sendProgramEmail } = require('../utils/mailer');
const audit = require('../utils/audit');
// const { sendAllReminders } = require('../utils/reminders');
const { userCreateSchema, passwordResetSchema } = require('../utils/validation');

const SUPER_ADMIN_EMAILS = ['skdiakhate@bem.sn', 'thiam-19510108@bem.sn'];

exports.exportParticipants = async (req, res) => {
    try {
        const participants = await prisma.participant.findMany({ orderBy: { createdAt: 'desc' } });

        // UTF-8 BOM to tell Excel this is UTF-8 encoding
        let csv = '\ufeff';

        // Header
        csv += 'N°;Nom;Prénom;Email;Téléphone;Profession / Fonction;Établissement / Organisme;Catégorie Badge;Statut Inscription;Émargement;Date Émargement;Table Ronde / Session;Moyen de Paiement;ID Transaction;Jeton QR Code;Date Inscription\n';

        participants.forEach((p, index) => {
            const dateStr = p.createdAt ? new Date(p.createdAt).toLocaleString('fr-FR') : '';
            const checkinDateStr = p.checkedInAt ? new Date(p.checkedInAt).toLocaleString('fr-FR') : (p.isCheckedIn ? 'Validé' : 'Non émargé');
            const phone = p.telephone ? `="${p.telephone}"` : '';
            const clean = (val) => (val || '').toString().replace(/;/g, ',').replace(/\n/g, ' ').replace(/\r/g, '');
            const status = p.registrationStatus === 'confirmed' ? 'Confirmé' : (p.registrationStatus === 'pending' ? 'En attente' : (p.registrationStatus || ''));

            csv += `${index + 1};${clean(p.nom)};${clean(p.prenom)};${clean(p.email)};${phone};${clean(p.poste)};${clean(p.entreprise)};${clean(p.categorieBadge)};${status};${p.isCheckedIn ? 'PRÉSENT' : 'NON ÉMARGÉ'};${checkinDateStr};${clean(p.roundTable)};${clean(p.paymentMethod)};${clean(p.transactionId)};${clean(p.qrCodeToken)};${dateStr}\n`;
        });

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=accreditations_aseguim_2026.csv');
        res.send(csv);

        await audit.log('EXPORT', 'Export CSV des accréditations ASEGUIM 2026.', req.user);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ message: 'Erreur lors de l\'export' });
    }
};

exports.resendEmail = async (req, res) => {
    const { email, id } = req.body;
    try {
        let participant;
        if (id) {
            participant = await prisma.participant.findUnique({ where: { id: parseInt(id) } });
        }
        if (!participant && email) {
            const cleanEmail = String(email).trim();
            participant = await prisma.participant.findFirst({
                where: {
                    email: { equals: cleanEmail, mode: 'insensitive' }
                }
            }) || await prisma.participant.findUnique({ where: { email: cleanEmail } });
        }
        if (!participant) return res.status(404).json({ message: 'Participant non trouvé' });

        await sendConfirmationEmail(participant);
        await prisma.participant.update({
            where: { id: participant.id },
            data: { emailSent: true, registrationStatus: 'confirmed', emailError: null }
        });

        await audit.log('RESEND_EMAIL', `Renvoi mail à: ${participant.email}`, req.user);
        res.json({ message: `Badge renvoyé avec succès à ${participant.email}`, participant });
    } catch (error) {
        console.error('Resend email error:', error);
        res.status(500).json({ message: error.message || 'Erreur lors de l\'envoi' });
    }
};

exports.getAuditLogs = async (req, res) => {
    try {
        const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' } });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

exports.getStaff = async (req, res) => {
    try {
        const staff = await prisma.staff.findMany({
            select: { id: true, name: true, email: true, requiresPasswordChange: true, twoFactorEnabled: true, createdAt: true },
            orderBy: { name: 'asc' }
        });
        res.json(staff);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

exports.createStaff = async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Privilèges Administrateur requis' });
    }
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Nom, email et mot de passe requis' });
        }

        // Check if email exists
        const existingStaff = await prisma.staff.findUnique({ where: { email } });
        if (existingStaff) {
            return res.status(400).json({ message: 'Un compte staff avec cet email existe déjà' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const staff = await prisma.staff.create({
            data: { name, email, password: hashedPassword, requiresPasswordChange: false, twoFactorEnabled: false },
            select: { id: true, name: true, email: true, requiresPasswordChange: true, twoFactorEnabled: true, createdAt: true }
        });
        await audit.log('STAFF_CREATED', `Membre du staff créé: ${email}`, req.user);
        res.status(201).json(staff);
    } catch (error) {
        console.error('Create staff error:', error);
        res.status(500).json({ message: 'Erreur lors de la création du staff' });
    }
};

exports.updateStaff = async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Privilèges Administrateur requis' });
    }
    const { id } = req.params;
    const { name, email, password } = req.body;

    try {
        const staff = await prisma.staff.findUnique({ where: { id: parseInt(id) } });
        if (!staff) return res.status(404).json({ message: 'Membre du staff non trouvé' });

        const updateData = {};
        if (name && name.trim()) updateData.name = name.trim();
        if (email && email.trim()) {
            const checkEmail = email.trim();
            const existing = await prisma.staff.findFirst({
                where: { email: checkEmail, NOT: { id: parseInt(id) } }
            });
            if (existing) return res.status(400).json({ message: 'Cet email est déjà utilisé par un autre membre du staff' });
            updateData.email = checkEmail;
        }
        if (password && password.trim().length >= 6) {
            updateData.password = await bcrypt.hash(password.trim(), 12);
        }

        const updated = await prisma.staff.update({
            where: { id: parseInt(id) },
            data: updateData,
            select: { id: true, name: true, email: true, requiresPasswordChange: true, twoFactorEnabled: true, createdAt: true }
        });

        await audit.log('STAFF_UPDATED', `Staff mis à jour (ID: ${id}, Email: ${updated.email})`, req.user);
        res.json(updated);
    } catch (error) {
        console.error('Update staff error:', error);
        res.status(500).json({ message: 'Erreur lors de la modification du membre du staff' });
    }
};

exports.deleteStaff = async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Privilèges Administrateur requis' });
    }
    const { id } = req.params;
    try {
        await prisma.staff.delete({ where: { id: parseInt(id) } });
        await audit.log('STAFF_DELETED', `Staff supprimé (ID: ${id})`, req.user);
        res.json({ message: 'Compte staff supprimé avec succès' });
    } catch (error) {
        console.error('Delete staff error:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression' });
    }
};

// --- Admin Management ---

exports.getAdmins = async (req, res) => {
    try {
        const admins = await prisma.admin.findMany({
            select: { id: true, name: true, email: true, isSuperAdmin: true, twoFactorEnabled: true, createdAt: true },
            orderBy: { name: 'asc' }
        });
        res.json(admins);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

exports.createAdmin = async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Privilèges Administrateur requis' });
    }
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Nom, email et mot de passe requis' });
        }

        const existingAdmin = await prisma.admin.findUnique({ where: { email } });
        if (existingAdmin) {
            return res.status(400).json({ message: 'Un compte administrateur avec cet email existe déjà' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const admin = await prisma.admin.create({
            data: {
                name,
                email,
                password: hashedPassword,
                isSuperAdmin: false,
                requiresPasswordChange: false,
                twoFactorEnabled: false
            },
            select: { id: true, name: true, email: true, isSuperAdmin: true, requiresPasswordChange: true, twoFactorEnabled: true, createdAt: true }
        });
        await audit.log('ADMIN_CREATED', `Admin créé par: ${req.user.email} -> ${email}`, req.user);
        res.status(201).json(admin);
    } catch (error) {
        console.error('Create admin error:', error);
        res.status(500).json({ message: 'Erreur lors de la création de l\'admin' });
    }
};

exports.updateAdmin = async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Privilèges Administrateur requis' });
    }
    const { id } = req.params;
    const { name, email, password } = req.body;

    try {
        const admin = await prisma.admin.findUnique({ where: { id: parseInt(id) } });
        if (!admin) return res.status(404).json({ message: 'Administrateur non trouvé' });

        const updateData = {};
        if (name && name.trim()) updateData.name = name.trim();
        if (email && email.trim()) {
            const checkEmail = email.trim();
            const existing = await prisma.admin.findFirst({
                where: { email: checkEmail, NOT: { id: parseInt(id) } }
            });
            if (existing) return res.status(400).json({ message: 'Cet email est déjà utilisé par un autre administrateur' });
            updateData.email = checkEmail;
        }
        if (password && password.trim().length >= 6) {
            updateData.password = await bcrypt.hash(password.trim(), 12);
        }

        const updated = await prisma.admin.update({
            where: { id: parseInt(id) },
            data: updateData,
            select: { id: true, name: true, email: true, isSuperAdmin: true, requiresPasswordChange: true, twoFactorEnabled: true, createdAt: true }
        });

        await audit.log('ADMIN_UPDATED', `Admin mis à jour (ID: ${id}, Email: ${updated.email})`, req.user);
        res.json(updated);
    } catch (error) {
        console.error('Update admin error:', error);
        res.status(500).json({ message: 'Erreur lors de la modification de l\'administrateur' });
    }
};

exports.deleteAdmin = async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Privilèges Administrateur requis' });
    }
    const { id } = req.params;
    const targetId = parseInt(id);

    try {
        if (req.user.id === targetId) {
            return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte administrateur actif' });
        }

        const adminToDelete = await prisma.admin.findUnique({ where: { id: targetId } });
        if (!adminToDelete) {
            return res.status(404).json({ message: 'Administrateur introuvable' });
        }

        if (adminToDelete.isSuperAdmin && !req.user.isSuperAdmin) {
            return res.status(403).json({ message: 'Seul le Super Administrateur peut supprimer un compte Super Admin' });
        }

        await prisma.admin.delete({ where: { id: targetId } });
        await audit.log('ADMIN_DELETED', `Admin supprimé par ${req.user.email} (ID: ${id})`, req.user);
        res.json({ message: 'Administrateur supprimé avec succès' });
    } catch (error) {
        console.error('Delete admin error:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression' });
    }
};

exports.resetUserPassword = async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Privilèges Administrateur requis' });
    }

    try {
        const { userId, role, newPassword } = req.body;
        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({ message: 'Le mot de passe doit comporter au moins 6 caractères' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        if (role === 'admin') {
            const admin = await prisma.admin.findUnique({ where: { id: userId } });
            if (!admin) return res.status(404).json({ message: 'Admin non trouvé' });

            await prisma.admin.update({
                where: { id: userId },
                data: { password: hashedPassword, requiresPasswordChange: false }
            });
            await audit.log('ADMIN_PASSWORD_RESET', `Mot de passe réinitialisé pour l'admin: ${admin.email} par ${req.user.email}`, req.user);
        } else {
            const staff = await prisma.staff.findUnique({ where: { id: userId } });
            if (!staff) return res.status(404).json({ message: 'Staff non trouvé' });

            await prisma.staff.update({
                where: { id: userId },
                data: { password: hashedPassword, requiresPasswordChange: false }
            });
            await audit.log('STAFF_PASSWORD_RESET', `Mot de passe réinitialisé pour le staff: ${staff.email} par ${req.user.email}`, req.user);
        }

        res.json({ message: 'Mot de passe réinitialisé avec succès' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Erreur lors de la réinitialisation' });
    }
};

/*
exports.triggerManualReminders = async (req, res) => {
    if (!req.user.isSuperAdmin) {
        return res.status(403).json({ message: 'Privilèges Super Admin requis' });
    }

    const { password } = req.body;
    if (!password) {
        return res.status(400).json({ message: 'Le mot de passe est requis pour cette opération critique.' });
    }

    try {
        const isMatch = await bcrypt.compare(password, req.user.password);
        if (!isMatch) {
            await audit.log('REMINDERS_AUTH_FAILED', `Tentative de rappel avec mauvais mot de passe par ${req.user.email}`, req.user);
            return res.status(401).json({ message: 'Mot de passe incorrect. Action refusée.' });
        }

        await audit.log('MANUAL_REMINDERS', `Déclenchement manuel des rappels par ${req.user.email}`, req.user);

        // Non-blocking trigger
        sendAllReminders();

        res.json({ message: 'Le processus d\'envoi massif a été lancé en arrière-plan.' });
    } catch (error) {
        console.error('Manual reminders error:', error);
        res.status(500).json({ message: 'Erreur lors du lancement des rappels' });
    }
};
*/
exports.sendTeamCredentials = async (req, res) => {
    const { recipientEmail, loginEmail, tempPassword } = req.body;

    if (!recipientEmail || !loginEmail || !tempPassword) {
        return res.status(400).json({ message: 'Tous les champs sont requis (Email destinataire, Identifiant, Mot de passe temporaire).' });
    }

    try {
        await sendTeamCredentialsEmail(recipientEmail, loginEmail, tempPassword);
        await audit.log('TEAM_CREDENTIALS_SENT', `Identifiants envoyés à ${recipientEmail} pour le compte ${loginEmail}`, req.user);
        res.json({ message: 'Emails d\'accès envoyés avec succès.' });
    } catch (error) {
        console.error('Send credentials error:', error);
        res.status(500).json({ message: 'Erreur lors de l\'envois des identifiants' });
    }
};

exports.updateParticipant = async (req, res) => {
    const { id } = req.params;
    const { nom, prenom, email, telephone, entreprise, poste, categorie_badge, formula } = req.body;

    try {
        // Check if email already exists for another participant
        if (email) {
            const existing = await prisma.participant.findFirst({
                where: { email, NOT: { id: parseInt(id) } }
            });
            if (existing) return res.status(400).json({ message: 'Cet email est déjà utilisé par un autre participant.' });
        }

        const updated = await prisma.participant.update({
            where: { id: parseInt(id) },
            data: { nom, prenom, email, telephone, entreprise, poste, categorieBadge: categorie_badge, formula }
        });

        await audit.log('PARTICIPANT_UPDATED', `Infos modifiées par Admin pour: ${updated.email}`, req.user);
        res.json(updated);
    } catch (error) {
        console.error('Update participant error:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour' });
    }
};

exports.triggerProgramEmail = async (req, res) => {
    try {
        // Envoi à tous les participants enregistrés ayant une adresse email
        let targets = await prisma.participant.findMany({
            where: {
                email: { not: null },
                NOT: { email: '' }
            }
        });

        if (targets.length === 0) {
            return res.status(400).json({ message: 'Aucun participant avec adresse email trouvé dans la base.' });
        }

        await audit.log('PROGRAM_EMAIL_TRIGGERED', `Envoi massif du programme J-1 déclenché par ${req.user.email} pour ${targets.length} participants`, req.user);

        // Exécution asynchrone sécurisée avec mise à jour du statut
        setImmediate(async () => {
            console.log(`[PROGRAM_EMAIL] Début de diffusion du programme à ${targets.length} participants...`);
            let successCount = 0;
            let errorCount = 0;

            for (const p of targets) {
                try {
                    await sendProgramEmail(p.email, `${p.prenom} ${p.nom}`);
                    await prisma.participant.update({
                        where: { id: p.id },
                        data: { programEmailSent: true }
                    });
                    successCount++;
                    // Cadence de 300ms pour préserver le quota SMTP Brevo
                    await new Promise(resolve => setTimeout(resolve, 300));
                } catch (err) {
                    console.error(`[PROGRAM_EMAIL] Échec pour ${p.email}:`, err.message);
                    errorCount++;
                }
            }
            console.log(`[PROGRAM_EMAIL] Diffusion du programme terminée. Succès: ${successCount}, Échecs: ${errorCount}`);
        });

        res.json({ message: `La diffusion du programme à ${targets.length} participants a été lancée en arrière-plan.` });
    } catch (error) {
        console.error('Trigger program email error:', error);
        res.status(500).json({ message: 'Erreur lors du lancement de la diffusion' });
    }
};

exports.triggerFeedbackEmail = async (req, res) => {
    try {
        const { sendFeedbackEmail } = require('../utils/mailer');
        const audit = require('../utils/audit');
        
        // Priorité aux participants ayant émargé ; si aucun émargé encore, envoi aux participants enregistrés
        let attendees = await prisma.participant.findMany({
            where: { isCheckedIn: true, email: { not: null }, NOT: { email: '' } }
        });

        if (attendees.length === 0) {
            attendees = await prisma.participant.findMany({
                where: { email: { not: null }, NOT: { email: '' } }
            });
        }

        if (attendees.length === 0) {
            return res.status(400).json({ message: "Aucun participant avec adresse email éligible." });
        }

        await audit.log('FEEDBACK_EMAIL_TRIGGERED', `Diffusion des actes et remerciements déclenchée par ${req.user.email} pour ${attendees.length} participants`, req.user);

        // Exécution asynchrone sécurisée avec mise à jour du statut
        setImmediate(async () => {
            console.log(`[FEEDBACK_EMAIL] Début d'envoi des remerciements et actes à ${attendees.length} personnes...`);
            let successCount = 0;
            let errorCount = 0;

            for (const p of attendees) {
                try {
                    await sendFeedbackEmail(p.email, `${p.prenom} ${p.nom}`);
                    await prisma.participant.update({
                        where: { id: p.id },
                        data: { feedbackEmailSent: true }
                    });
                    successCount++;
                    await new Promise(resolve => setTimeout(resolve, 300));
                } catch (err) {
                    console.error(`[FEEDBACK_EMAIL] Échec pour ${p.email}:`, err.message);
                    errorCount++;
                }
            }
            console.log(`[FEEDBACK_EMAIL] Diffusion des actes terminée. Succès: ${successCount}, Échecs: ${errorCount}`);
        });

        res.json({ message: `L'envoi des remerciements et actes à ${attendees.length} participants a été lancé en arrière-plan.` });
    } catch (error) {
        console.error('Trigger feedback email error:', error);
        res.status(500).json({ message: 'Erreur lors du lancement de l\'envoi des feedbacks' });
    }
};

exports.triggerJourJEmail = async (req, res) => {
    try {
        const { sendEncouragementEmail } = require('../utils/mailer');
        const audit = require('../utils/audit');
        
        const allParticipants = await prisma.participant.findMany({
            where: {
                email: { not: null },
                NOT: { email: '' }
            }
        });

        if (allParticipants.length === 0) {
            return res.status(400).json({ message: "Aucun participant enregistré avec une adresse email." });
        }

        await audit.log('JOUR_J_EMAIL_TRIGGERED', `Notification d'ouverture Jour J déclenchée par ${req.user.email} pour ${allParticipants.length} inscrits`, req.user);

        // Exécution asynchrone sécurisée avec mise à jour du statut
        setImmediate(async () => {
            console.log(`[JOUR_J_EMAIL] Début d'envoi de la notification Jour J à ${allParticipants.length} participants...`);
            let successCount = 0;
            let errorCount = 0;

            for (const p of allParticipants) {
                try {
                    await sendEncouragementEmail(p.email, `${p.prenom} ${p.nom}`);
                    await prisma.participant.update({
                        where: { id: p.id },
                        data: { jourJEmailSent: true }
                    });
                    successCount++;
                    await new Promise(resolve => setTimeout(resolve, 300));
                } catch (err) {
                    console.error(`[JOUR_J_EMAIL] Échec pour ${p.email}:`, err.message);
                    errorCount++;
                }
            }
            console.log(`[JOUR_J_EMAIL] Envoi Jour J terminé. Succès: ${successCount}, Échecs: ${errorCount}`);
        });

        res.json({ message: `La notification d'ouverture Jour J a été lancée pour ${allParticipants.length} participants.` });
    } catch (error) {
        console.error('Trigger jour-j email error:', error);
        res.status(500).json({ message: 'Erreur lors du lancement de la notification Jour J' });
    }
};
