const prisma = require('../db');
const { sendConfirmationEmail } = require('../utils/mailer');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { registrationSchema } = require('../utils/validation');

exports.register = async (req, res) => {
    try {
        const { nom, prenom, email, telephone, entreprise, poste, secteurs, categorie_badge, payment_method, transaction_id, formula, amount, registration_status, round_table } = req.body;

        // Auto-categorize based on formula/pack
        let finalCategory = categorie_badge;
        if (formula) {
            const f = formula.toLowerCase();
            if (f.includes('formule standard') || f.includes('formule premium') || f.includes('formule gold')) {
                finalCategory = 'Exposant';
            } else if (f.includes('pack standard') || f.includes('pack premium')) {
                finalCategory = 'Partenaire / Sponsor';
            }
        }

        // 1. Capacity check
        const config = await prisma.setting.findUnique({ where: { key: 'max_capacity' } });
        const maxCapacity = config ? parseInt(config.value) : 1000;
        const totalInscrits = await prisma.participant.count();
        if (totalInscrits >= maxCapacity) return res.status(422).json({ message: 'Événement complet' });

        // 2. Duplicate check
        const existing = await prisma.participant.findUnique({ where: { email } });
        if (existing) return res.status(400).json({ message: 'Cet email est déjà utilisé.' });

        // 3. Create
        const participant = await prisma.participant.create({
            data: {
                nom, prenom, email, telephone, entreprise, poste, secteurs,
                categorieBadge: finalCategory,
                formula,
                amount: amount ? parseInt(amount) : null,
                paymentMethod: payment_method,
                transactionId: transaction_id,
                qrCodeToken: uuidv4(),
                registrationStatus: registration_status || 'pending',
                emailSent: false,
                consentTimestamp: new Date(),
                roundTable: round_table
            }
        });

        // 4. Handle confirmation and email
        if (participant.registrationStatus === 'confirmed') {
            try {
                await sendConfirmationEmail(participant);
                await prisma.participant.update({ where: { id: participant.id }, data: { emailSent: true } });
            } catch (err) {
                console.error('[REG] Email failed:', err);
            }
        }

        return res.status(201).json({ message: 'Inscription réussie', participant });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

exports.updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const audit = require('../utils/audit');

    try {
        const participant = await prisma.participant.findUnique({ where: { id: parseInt(id) } });
        if (!participant) return res.status(404).json({ message: 'Participant non trouvé' });

        const updated = await prisma.participant.update({
            where: { id: parseInt(id) },
            data: { registrationStatus: status }
        });

        // If newly confirmed, send the badge email
        if (status === 'confirmed' && !participant.emailSent) {
            try {
                const { sendPaymentConfirmationEmail, sendConfirmationEmail } = require('../utils/mailer');
                
                // Send Payment Success Email
                await sendPaymentConfirmationEmail(updated);
                
                // Send Badge Email
                await sendConfirmationEmail(updated);
                
                await prisma.participant.update({ where: { id: updated.id }, data: { emailSent: true } });
            } catch (err) {
                console.error('[STATUS] Email failed:', err);
            }
        }

        await audit.log('STATUS_UPDATE', `Statut de ${updated.email} changé en: ${status}`, req.user);
        res.json({ message: `Inscription ${status}`, participant: updated });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la mise à jour' });
    }
};

exports.getAll = async (req, res) => {
    try {
        const participants = await prisma.participant.findMany({
            include: { checkins: true },
            orderBy: { createdAt: 'desc' }
        });

        const today = new Date().toISOString().split('T')[0];
        
        const mapped = participants.map(p => ({
            ...p,
            isCheckedInToday: p.checkins.some(c => c.scanDate === today)
        }));

        res.json(mapped);
    } catch (error) {
        console.error('[GET ALL ERROR]', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

exports.checkIn = async (req, res) => {
    const { token } = req.params;
    const audit = require('../utils/audit');

    try {
        const participants = await prisma.participant.findMany({
            where: {
                qrCodeToken: { startsWith: token }
            }
        });

        if (participants.length === 0) {
            return res.status(404).json({ message: 'Participant non trouvé' });
        }

        if (participants.length > 1) {
            return res.status(422).json({ message: 'Plusieurs participants correspondent. Précisez le code.' });
        }

        const participant = participants[0];
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

        // Check if already scanned TODAY
        const existingCheckIn = await prisma.checkIn.findUnique({
            where: {
                participantId_scanDate: {
                    participantId: participant.id,
                    scanDate: today
                }
            }
        });

        if (existingCheckIn) {
            return res.status(409).json({ 
                status: 'ALREADY_CHECKED_IN',
                message: `ALERTE : Ce badge a déjà été contrôlé pour la journée du ${today} !`, 
                participant 
            });
        }

        // Create new check-in for today
        const checkin = await prisma.checkIn.create({
            data: {
                participantId: participant.id,
                scanDate: today,
                scannedBy: req.user?.role || 'staff'
            }
        });

        // Update participant status (legacy support)
        const updated = await prisma.participant.update({
            where: { id: participant.id },
            data: { 
                isCheckedIn: true,
                checkedInAt: new Date()
            }
        });

        await audit.log('CHECKIN', `Validation de présence (Jour ${today}): ${updated.prenom} ${updated.nom}`, req.user);

        res.json({ message: 'Check-in réussi ! Entrée validée pour aujourd\'hui.', participant: updated });
    } catch (error) {
        console.error('[CHECKIN] Error:', error);
        res.status(500).json({ message: 'Erreur serveur lors du check-in' });
    }
};

exports.stats = async (req, res) => {
    try {
        const config = await prisma.setting.findUnique({ where: { key: 'max_capacity' } });
        const maxCapacity = config ? parseInt(config.value) : 1000;

        const participants = await prisma.participant.findMany();
        console.log(`[STATS] Found ${participants.length} participants in DB.`);
        
        const totalInscrits = participants.length;
        const totalPresent = participants.filter(p => p.isCheckedIn).length;
        const emailFailures = participants.filter(p => p.registrationStatus === 'email_failed').length;

        // Calculate check-in details (3-day event)
        const checkins = await prisma.checkIn.findMany({
            orderBy: { scanDate: 'asc' }
        });
        const totalScansEvent = checkins.length;

        const presencesParJourMap = {};
        checkins.forEach(c => {
            presencesParJourMap[c.scanDate] = (presencesParJourMap[c.scanDate] || 0) + 1;
        });

        const presencesParJour = Object.entries(presencesParJourMap).map(([date, count]) => ({
            date,
            count
        })).sort((a, b) => a.date.localeCompare(b.date));

        // Calculate revenue based ONLY on confirmed payments
        const confirmedRevenue = participants
            .filter(p => p.registrationStatus === 'confirmed' && p.amount)
            .reduce((acc, p) => acc + (p.amount || 0), 0);

        // Stats by category
        const statsParCategorie = {};
        participants.forEach(p => {
            statsParCategorie[p.categorieBadge] = (statsParCategorie[p.categorieBadge] || 0) + 1;
        });

        res.json({
            debug_time: new Date().toISOString(),
            jauge_max: maxCapacity,
            total_inscrits: totalInscrits,
            total_present: totalPresent,
            total_scans_event: totalScansEvent,
            presences_par_jour: presencesParJour,
            revenue: confirmedRevenue,
            taux_remplissage: Math.round((totalInscrits / maxCapacity) * 100),
            taux_presence: totalInscrits > 0 ? Math.round((totalPresent / totalInscrits) * 100) : 0,
            stats_par_categorie: Object.entries(statsParCategorie).map(([k, v]) => ({ categorie_badge: k, total: v })),
            email_failures: emailFailures,
            presences_par_heure: participants
                .filter(p => p.isCheckedIn && p.checkedInAt)
                .reduce((acc, p) => {
                    const hour = new Date(p.checkedInAt).getHours();
                    const hourStr = `${hour}h`;
                    const existing = acc.find(item => item.hour === hourStr);
                    if (existing) existing.count++;
                    else acc.push({ hour: hourStr, count: 1 });
                    return acc;
                }, [])
                .sort((a, b) => parseInt(a.hour) - parseInt(b.hour))
        });
    } catch (err) {
        console.error('[STATS ERROR]', err);
        res.status(500).json({ message: 'Erreur lors de la récupération des statistiques', error: err.message });
    }
};

exports.lookup = async (req, res) => {
    const { email, telephone } = req.body;

    try {
        const participant = await prisma.participant.findFirst({
            where: {
                OR: [
                    email ? { email: email } : null,
                    telephone ? { telephone: telephone } : null
                ].filter(Boolean)
            }
        });

        if (!participant) {
            return res.status(404).json({ message: 'Aucune inscription trouvée avec ces informations.' });
        }

        // Filter sensitive data
        const safeParticipant = {
            prenom: participant.prenom,
            nom: participant.nom,
            email: participant.email,
            telephone: participant.telephone,
            entreprise: participant.entreprise,
            poste: participant.poste,
            categorieBadge: participant.categorieBadge,
            qrCodeToken: participant.qrCodeToken
        };

        res.json(safeParticipant);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la recherche.' });
    }
};

exports.updateParticipant = async (req, res) => {
    try {
        const { nom, prenom, email, telephone, entreprise, poste, secteurs, categorie_badge, payment_method, transaction_id, round_table } = req.body;
        
        // 1. Get Token (Check Header first, then Body fallback)
        const correctionToken = req.headers['x-correction-token'] || req.body.correctionToken;

        if (!correctionToken) {
            console.error('[UPDATE] Auth failed: Jeton absent des headers et du body.');
            return res.status(401).json({ 
                message: 'Session de modification invalide ou absente.',
                debug: 'Missing correctionToken'
            });
        }

        let verifiedToken;
        try {
            verifiedToken = jwt.verify(correctionToken, process.env.JWT_SECRET);
            if (verifiedToken.type !== 'participant_correction') {
                throw new Error('Type de jeton invalide');
            }
        } catch (err) {
            return res.status(401).json({ message: 'Votre session a expiré. Veuillez redemander un code.' });
        }

        const tokenEmail = verifiedToken.email;

        // 2. Fetch participant
        const participant = await prisma.participant.findUnique({ where: { email: tokenEmail } });
        if (!participant) {
            return res.status(404).json({ message: 'Participant non trouvé.' });
        }

        // Check if new email is already taken
        if (email !== tokenEmail) {
            const existing = await prisma.participant.findUnique({ where: { email } });
            if (existing) {
                return res.status(400).json({ message: 'La nouvelle adresse e-mail est déjà utilisée.' });
            }
        }

        // 3. Update the record
        const updated = await prisma.participant.update({
            where: { id: participant.id },
            data: {
                nom,
                prenom,
                email, // New email from validatedData
                telephone,
                entreprise,
                poste,
                secteurs,
                categorieBadge: categorie_badge,
                paymentMethod: payment_method,
                transactionId: transaction_id,
                // Status is NOT forced here to prevent payment bypass
                roundTable: round_table
            }
        });

        // No need to delete OTP here, it was deleted in verifyOTP

        try {
            await sendConfirmationEmail(updated);
            await prisma.participant.update({
                where: { id: updated.id },
                data: { 
                    emailSent: true
                    // We only re-confirm if it's already confirmed or if we want to ensure it is.
                    // But here we just leave it as is.
                }
            });
            const audit = require('../utils/audit');
            await audit.log('SELF_UPDATE', `Mise à jour des informations par le participant: ${updated.email}`, { participantId: updated.id });
            res.json({ message: 'Informations mises à jour et nouveau badge envoyé !', participant: updated });
        } catch (emailError) {
            console.error('[UPDATE] Email failed:', emailError);
            res.status(201).json({ 
                message: 'Informations mises à jour, mais l\'envoi du mail a échoué. Veuillez contacter le support.', 
                participant: updated 
            });
        }

    } catch (error) {
        console.error('Update error:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour.' });
    }
};

exports.requestOTP = async (req, res) => {
    const { email } = req.body;

    try {
        const participant = await prisma.participant.findUnique({ where: { email } });
        if (!participant) {
            return res.status(404).json({ message: 'Aucun compte trouvé avec cet e-mail.' });
        }

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

        await prisma.otp.upsert({
            where: { email },
            update: { code, expiresAt, createdAt: new Date() },
            create: { email, code, expiresAt }
        });

        const { sendOTPEmail } = require('../utils/mailer');
        sendOTPEmail(email, code).catch(err => console.error('[OTP SEND FAIL]', err));

        res.json({ message: 'Code envoyé !' });
    } catch (error) {
        console.error('[OTP REQUEST] Error:', error);
        res.status(500).json({ message: 'Erreur lors de l\'envoi du code.' });
    }
};

exports.verifyOTP = async (req, res) => {
    const { email, code } = req.body;

    try {
        const otpRecord = await prisma.otp.findUnique({ where: { email } });

        if (!otpRecord || otpRecord.code !== code) {
            return res.status(400).json({ message: 'Code invalide.' });
        }

        if (new Date() > otpRecord.expiresAt) {
            return res.status(400).json({ message: 'Code expiré. Veuillez en redemander un.' });
        }

        const participant = await prisma.participant.findUnique({ where: { email } });
        
        // Generate a 15 min token for this modification session
        const correctionToken = jwt.sign(
            { type: 'participant_correction', email: participant.email },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        // Success: Clean up OTP now that we have a JWT
        await prisma.otp.delete({ where: { email } });

        // Filter sensitive data
        const safeParticipant = {
            prenom: participant.prenom,
            nom: participant.nom,
            email: participant.email,
            telephone: participant.telephone,
            entreprise: participant.entreprise,
            poste: participant.poste,
            categorieBadge: participant.categorieBadge,
            qrCodeToken: participant.qrCodeToken
        };

        res.json({ participant: safeParticipant, token: correctionToken });
    } catch (error) {
        console.error('[OTP VERIFY] Error:', error);
        res.status(500).json({ message: 'Erreur lors de la vérification.' });
    }
};

exports.issueStaffBadge = async (req, res) => {
    try {
        const { nom, prenom, email, telephone, entreprise, poste, categorie_badge, round_table, send_email = true } = req.body;

        if (!nom || !prenom || !email) {
            return res.status(400).json({ message: 'Nom, prénom et email requis pour générer le badge.' });
        }

        const cleanEmail = email.trim().toLowerCase();
        const category = categorie_badge || 'Pass Participant Officiel';

        let participant = await prisma.participant.findUnique({ where: { email: cleanEmail } });

        if (participant) {
            participant = await prisma.participant.update({
                where: { id: participant.id },
                data: {
                    nom,
                    prenom,
                    telephone: telephone || participant.telephone,
                    entreprise: entreprise || participant.entreprise,
                    poste: poste !== undefined ? poste : participant.poste,
                    categorieBadge: category,
                    formula: category,
                    roundTable: round_table !== undefined ? round_table : participant.roundTable,
                    registrationStatus: 'confirmed'
                }
            });
        } else {
            participant = await prisma.participant.create({
                data: {
                    nom,
                    prenom,
                    email: cleanEmail,
                    telephone: telephone || '',
                    entreprise: entreprise || '',
                    poste: poste || '',
                    categorieBadge: category,
                    formula: category,
                    roundTable: round_table || '',
                    qrCodeToken: uuidv4(),
                    registrationStatus: 'confirmed',
                    paymentMethod: 'invitation_staff',
                    transactionId: 'INVITE_STAFF',
                    emailSent: false,
                    consentTimestamp: new Date()
                }
            });
        }

        let emailSent = false;
        let emailError = null;

        if (send_email) {
            try {
                await sendConfirmationEmail(participant);
                await prisma.participant.update({
                    where: { id: participant.id },
                    data: { emailSent: true, emailError: null }
                });
                emailSent = true;
            } catch (err) {
                console.error('[STAFF_BADGE] Erreur envoi email:', err.message);
                emailError = err.message;
            }
        }

        const audit = require('../utils/audit');
        await audit.log('STAFF_BADGE_ISSUED', `Badge invité émis par Staff/Admin (${req.user?.email || 'Staff'}) pour: ${participant.email} (${category})`, req.user);

        return res.status(201).json({
            message: emailSent 
                ? `Badge généré et transmis par email à ${participant.email}` 
                : (emailError ? `Badge généré avec succès (l'envoi d'email a échoué: ${emailError})` : `Badge généré avec succès pour ${participant.prenom} ${participant.nom}`),
            participant,
            emailSent,
            emailError
        });

    } catch (error) {
        console.error('Issue staff badge error:', error);
        res.status(500).json({ message: error.message || 'Erreur lors de la génération du badge' });
    }
};

exports.resendStaffBadge = async (req, res) => {
    try {
        const { id } = req.params;
        const participant = await prisma.participant.findUnique({ where: { id: parseInt(id) } });

        if (!participant) {
            return res.status(404).json({ message: 'Invité introuvable' });
        }

        await sendConfirmationEmail(participant);
        await prisma.participant.update({
            where: { id: participant.id },
            data: { emailSent: true, emailError: null }
        });

        const audit = require('../utils/audit');
        await audit.log('STAFF_BADGE_RESENT', `Badge renvoyé par ${req.user?.email || 'Staff'} à ${participant.email}`, req.user);

        return res.json({ message: `Badge renvoyé avec succès à ${participant.email}`, participant });
    } catch (error) {
        console.error('Resend staff badge error:', error);
        res.status(500).json({ message: error.message || 'Erreur lors du renvoi du badge' });
    }
};



