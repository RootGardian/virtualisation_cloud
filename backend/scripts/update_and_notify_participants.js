const prisma = require('../src/db');
const { logoBase64 } = require('../src/utils/mailer');
require('dotenv').config();

const emailsToCorrect = [
    'babacarsadikhfaye6@gmail.com',
    'aliounebadaradiop2023@gmail.com',
    'nguiranemn@gmail.com',
    'seckcherif442@gmail.com'
];

async function runCorrection() {
    console.log('[CORRECTION] Initializing correction for 4 target emails...');
    const apiKey = process.env.BREVO_API_KEY;
    const url = 'https://api.brevo.com/v3/smtp/email';

    if (!apiKey) {
        console.error('[CORRECTION] Missing Brevo API key');
        return;
    }

    for (const email of emailsToCorrect) {
        console.log(`\n--------------------------------------------`);
        console.log(`[CORRECTION] Processing: ${email}`);

        const participant = await prisma.participant.findUnique({
            where: { email }
        });

        if (!participant) {
            console.warn(`[CORRECTION] WARNING: Participant with email ${email} NOT found in database.`);
            continue;
        }

        console.log(`[CORRECTION] Found participant: ${participant.prenom} ${participant.nom} (Current Category: ${participant.categorieBadge})`);

        // 1. Update in the DB to "Pass Visiteur"
        await prisma.participant.update({
            where: { id: participant.id },
            data: {
                categorieBadge: 'Pass Visiteur',
                registrationStatus: 'confirmed' // Make sure it's confirmed
            }
        });
        console.log(`[CORRECTION] Successfully updated DB status to "Pass Visiteur"`);

        // 2. Send beautiful custom email explaining the irregularity
        const emailData = {
            sender: {
                name: process.env.MAIL_FROM_NAME || 'Dakar Marketing',
                email: process.env.MAIL_FROM_ADDRESS
            },
            to: [{
                email: participant.email,
                name: `${participant.prenom} ${participant.nom}`
            }],
            subject: 'Correction importante d\'inscription - La Foire de l\'Entrepreneuriat',
            htmlContent: `
            <div style="background-color: #f8fafc; color: #1e293b; font-family: 'Helvetica', Arial, sans-serif; padding: 40px; border-radius: 20px; border: 1px solid #e2e8f0; max-width: 600px; margin: auto;">
                <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #c40030; padding-bottom: 20px;">
                    <h1 style="color: #c40030; font-size: 24px; font-weight: 900; margin: 0; text-transform: uppercase; letter-spacing: 1px;">Mise à jour d'inscription</h1>
                    <p style="color: #64748b; font-size: 14px; margin: 5px 0 0 0; font-weight: bold;">LA FOIRE DE L'ENTREPRENEURIAT 2026</p>
                </div>
                
                <p style="font-size: 16px; line-height: 1.6;">Bonjour <strong>${participant.prenom} ${participant.nom}</strong>,</p>
                
                <p style="font-size: 16px; line-height: 1.6;">Nous vous contactons concernant votre inscription à l'événement <strong>La Foire de l'Entrepreneuriat</strong>.</p>
                
                <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 20px; border-radius: 8px; margin: 25px 0;">
                    <p style="margin: 0; font-weight: 700; color: #b45309; font-size: 15px;">⚠️ Rectification de votre catégorie d'inscription :</p>
                    <p style="margin: 10px 0 0 0; color: #78350f; font-size: 14px; line-height: 1.5;">
                        Notre équipe d'organisation a relevé une irrégularité dans votre formulaire : vous vous étiez inscrit dans la catégorie <strong>Speaker / Intervenant</strong> alors que votre inscription correspond à un <strong>Pass Visiteur</strong>. 
                        <br/><br/>
                        Conformément à nos politiques d'accès, <strong>votre statut a été corrigé et mis à jour comme Pass Visiteur</strong>.
                    </p>
                </div>

                <p style="font-size: 15px; line-height: 1.6;">Votre badge d'accès officiel a été régénéré avec succès. Vous trouverez ci-dessous vos nouvelles informations de validation ainsi que votre QR Code d'entrée :</p>

                <div style="background-color: #ffffff; padding: 25px; border-radius: 16px; border: 2px solid #f1f5f9; margin: 30px 0; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.02);">
                    <p style="font-size: 12px; color: #94a3b8; margin: 0 0 5px 0; text-transform: uppercase; letter-spacing: 1px;">VOTRE NOUVEAU BADGE</p>
                    <h3 style="font-size: 22px; font-weight: 900; color: #1b2631; margin: 0 0 20px 0; text-transform: uppercase;">${participant.prenom} ${participant.nom}</h3>
                    
                    <div style="background-color: #1b2631; color: white; display: inline-block; padding: 8px 25px; border-radius: 50px; font-weight: 800; font-size: 13px; text-transform: uppercase; margin-bottom: 25px; letter-spacing: 1px;">
                        PASS VISITEUR
                    </div>

                    <div style="width: 160px; height: 160px; margin: 0 auto 15px; background: white; padding: 10px; border: 1px solid #e2e8f0; border-radius: 12px; display: flex; align-items: center; justify-content: center;">
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${participant.qrCodeToken}" width="150" height="150" alt="QR Code" />
                    </div>
                    <p style="font-family: monospace; font-size: 13px; color: #64748b; margin: 0;">ID: ${participant.qrCodeToken.substring(0, 8).toUpperCase()}</p>
                </div>

                <p style="font-size: 15px; line-height: 1.6;">Veuillez conserver cet e-mail et présenter ce QR Code sur votre smartphone à l'accueil dès votre arrivée pour obtenir votre badge physique.</p>
                
                <div style="background-color: #f1f5f9; padding: 20px; border-radius: 12px; margin-top: 30px;">
                    <p style="margin: 0; font-size: 13px; font-weight: 700; color: #475569;"> Rappel des dates :</p>
                    <p style="margin: 5px 0 0 0; font-size: 13px; color: #64748b;">Jeudi 21, Vendredi 22 et Samedi 23 Mai 2026 à BEM Dakar.</p>
                </div>

                <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;">
                <p style="font-size: 12px; color: #94a3b8; text-align: center;">&copy; 2026 Dakar Marketing - Junior Entreprise BEM Dakar</p>
            </div>
            `
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'api-key': apiKey
                },
                body: JSON.stringify(emailData)
            });

            if (!response.ok) {
                const errResult = await response.json();
                console.error(`[CORRECTION] Brevo error for ${email}:`, errResult);
            } else {
                console.log(`[CORRECTION] Corrective email successfully sent to ${email}`);
            }
        } catch (e) {
            console.error(`[CORRECTION] Network error sending email to ${email}:`, e.message);
        }
    }
    console.log('\n[CORRECTION] Finished correction execution.');
}

runCorrection()
    .catch(err => console.error('[CORRECTION CRITICAL ERROR]', err))
    .finally(() => prisma.$disconnect());
