require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mailer = require('../src/utils/mailer');

const TARGET_EMAIL = process.argv[2] || 'ahmedbangoura852@gmail.com';

async function sendAllTypes() {
    console.log(`====================================================`);
    console.log(`🚀 ENVOI DES DIFFÉRENTS TYPES D'EMAILS À : ${TARGET_EMAIL}`);
    console.log(`====================================================\n`);

    const fakeParticipantVIP = {
        id: 1,
        prenom: 'Ahmed Albert',
        nom: 'Bangoura',
        email: TARGET_EMAIL,
        entreprise: 'Délégation d\'Honneur • Présidence & Partenaires',
        categorieBadge: 'Pass VIP & Invité d\'Honneur',
        roundTable: 'Mines, Énergie & Horizon Simandou 2040',
        qrCodeToken: 'ASG26-VIP-MOHAMMEDIA-2026'
    };

    const results = [];

    // 1. SÉCURITÉ & AUTHENTIFICATION OTP (AVANT INSCRIPTION / CONNEXION)
    try {
        console.log(`[1/6] Envoi : Code de Sécurité / OTP Temporaire...`);
        await mailer.sendOTPEmail(TARGET_EMAIL, '167098');
        console.log(`  ✅ [1/6] Code de Sécurité OTP envoyé avec succès !`);
        results.push({ type: '1. Sécurité OTP Temporaire', status: 'SUCCESS' });
    } catch (e) {
        console.error(`  ❌ [1/6] Erreur Sécurité OTP :`, e.message);
        results.push({ type: '1. Sécurité OTP Temporaire', status: 'FAILED', error: e.message });
    }

    // 2. CONFIRMATION D'ACCRÉDITATION AVEC BADGE OFFICIEL (DÈS VALIDATION)
    try {
        console.log(`[2/6] Envoi : Badge Officiel ASEGUIM (VIP & Invité d'Honneur)...`);
        await mailer.sendConfirmationEmail(fakeParticipantVIP);
        console.log(`  ✅ [2/6] Badge officiel envoyé avec succès !`);
        results.push({ type: '2. Badge Officiel ASEGUIM', status: 'SUCCESS' });
    } catch (e) {
        console.error(`  ❌ [2/6] Erreur Badge Officiel :`, e.message);
        results.push({ type: '2. Badge Officiel ASEGUIM', status: 'FAILED', error: e.message });
    }

    // 3. IDENTIFIANTS COMPTE STAFF & ADMINISTRATION
    try {
        console.log(`[3/6] Envoi : Identifiants Espace Staff / Admin...`);
        await mailer.sendTeamCredentialsEmail(TARGET_EMAIL, TARGET_EMAIL, 'AseguimStaff2026!');
        console.log(`  ✅ [3/6] Identifiants transmis avec succès !`);
        results.push({ type: '3. Identifiants Staff/Admin', status: 'SUCCESS' });
    } catch (e) {
        console.error(`  ❌ [3/6] Erreur Identifiants :`, e.message);
        results.push({ type: '3. Identifiants Staff/Admin', status: 'FAILED', error: e.message });
    }

    // 4. RAPPEL J-1 & PROGRAMME OFFICIEL DES 2 JOURS (VEILLE DU SOMMET)
    try {
        console.log(`[4/6] Envoi : Rappel J-1 & Programme Officiel des 2 Jours...`);
        await mailer.sendReminderEmail(TARGET_EMAIL, 'Ahmed Albert Bangoura', 'Invité d\'Honneur');
        console.log(`  ✅ [4/6] Rappel J-1 & Programme envoyés avec succès !`);
        results.push({ type: '4. Rappel J-1 & Programme (2 Jours)', status: 'SUCCESS' });
    } catch (e) {
        console.error(`  ❌ [4/6] Erreur Rappel J-1 :`, e.message);
        results.push({ type: '4. Rappel J-1 & Programme (2 Jours)', status: 'FAILED', error: e.message });
    }

    // 5. JOUR J — OUVERTURE DES PORTIQUES & ÉMARGEMENT (MATIN DU SOMMET)
    try {
        console.log(`[5/6] Envoi : Notification Jour J (Ouverture des Portiques)...`);
        await mailer.sendEncouragementEmail(TARGET_EMAIL, 'Ahmed Albert Bangoura');
        console.log(`  ✅ [5/6] Notification Jour J envoyée avec succès !`);
        results.push({ type: '5. Notification Jour J (Accès Direct)', status: 'SUCCESS' });
    } catch (e) {
        console.error(`  ❌ [5/6] Erreur Notification Jour J :`, e.message);
        results.push({ type: '5. Notification Jour J (Accès Direct)', status: 'FAILED', error: e.message });
    }

    // 6. POST-ÉVÉNEMENT — REMERCIEMENTS, ACTES OFFICIELS & LIVRE BLANC (LE DERNIER MAIL)
    try {
        console.log(`[6/6] Envoi : Clôture, Remerciements & Actes Officiels...`);
        await mailer.sendFeedbackEmail(TARGET_EMAIL, 'Ahmed Albert Bangoura');
        console.log(`  ✅ [6/6] Remerciements & Actes envoyés avec succès !`);
        results.push({ type: '6. Remerciements & Actes (Post-Événement)', status: 'SUCCESS' });
    } catch (e) {
        console.error(`  ❌ [6/6] Erreur Remerciements & Actes :`, e.message);
        results.push({ type: '6. Remerciements & Actes (Post-Événement)', status: 'FAILED', error: e.message });
    }

    console.log(`\n====================================================`);
    console.log(`📊 BILAN DES ENVOIS :`);
    console.table(results);
    console.log(`====================================================`);
}

sendAllTypes();

