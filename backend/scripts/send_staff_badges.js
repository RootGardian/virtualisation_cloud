require('dotenv').config({ path: '../.env' });
const path = require('path');
const prisma = require('../src/db');
const { sendConfirmationEmail } = require('../src/utils/mailer');

async function main() {
    console.log('=== DEBUT DE L\'ENVOI DES BADGES AU STAFF & AJOUT EN TANT QUE PARTICIPANTS ===\n');

    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
        console.error('Erreur: La clé API Brevo (BREVO_API_KEY) est absente du fichier .env.');
        return;
    }

    try {
        // 1. Récupérer tous les membres du staff
        const staffMembers = await prisma.staff.findMany();
        console.log(`[STAFF] Trouvé ${staffMembers.length} membres du staff dans la table 'Staff'.`);

        let insertedCount = 0;
        let updatedCount = 0;
        let emailsSentCount = 0;
        let emailsFailedCount = 0;

        for (const member of staffMembers) {
            console.log(`\nTraitement de : ${member.name} (${member.email})`);
            
            // Séparer le prénom et le nom
            const nameParts = member.name.trim().split(/\s+/);
            const prenom = nameParts[0] || 'Staff';
            const nom = nameParts.slice(1).join(' ') || 'BEM';

            // Vérifier s'il existe déjà dans la table Participant
            let participant = await prisma.participant.findUnique({
                where: { email: member.email }
            });

            if (!participant) {
                // Créer le participant de catégorie STAFF
                participant = await prisma.participant.create({
                    data: {
                        prenom: prenom,
                        nom: nom,
                        email: member.email,
                        telephone: '+221770000000', // Numéro par défaut
                        entreprise: 'BEM Dakar',
                        poste: 'Staff',
                        categorieBadge: 'STAFF',
                        registrationStatus: 'confirmed',
                        emailSent: false
                    }
                });
                console.log(`  -> Créé avec succès dans la table Participant (ID: ${participant.id})`);
                insertedCount++;
            } else {
                // Mettre à jour sa catégorie et s'assurer qu'il est "confirmed"
                participant = await prisma.participant.update({
                    where: { id: participant.id },
                    data: {
                        categorieBadge: 'STAFF',
                        registrationStatus: 'confirmed'
                    }
                });
                console.log(`  -> Participant existant mis à jour vers la catégorie 'STAFF' (ID: ${participant.id})`);
                updatedCount++;
            }

            // Envoyer le badge si l'email n'a pas encore été envoyé
            if (!participant.emailSent) {
                console.log(`  -> Tentative d'envoi du badge e-mail...`);
                try {
                    await sendConfirmationEmail(participant);
                    
                    // Mettre à jour le statut d'envoi de l'email
                    await prisma.participant.update({
                        where: { id: participant.id },
                        data: {
                            emailSent: true,
                            emailError: null
                        }
                    });
                    
                    console.log(`  -> E-mail du badge envoyé avec succès ! ✅`);
                    emailsSentCount++;
                } catch (sendError) {
                    console.error(`  -> Échec de l'envoi de l'e-mail: ${sendError.message} ❌`);
                    
                    // Enregistrer l'erreur dans la base de données
                    await prisma.participant.update({
                        where: { id: participant.id },
                        data: {
                            emailError: sendError.message
                        }
                    });
                    emailsFailedCount++;
                }
            } else {
                console.log(`  -> Le badge e-mail a déjà été marqué comme envoyé précédemment.`);
            }

            // Un court délai pour éviter de surcharger l'API de Brevo
            await new Promise(resolve => setTimeout(resolve, 300));
        }

        console.log('\n========================================');
        console.log('=== BILAN DE L\'OPERATION ===');
        console.log(`- Nouveaux comptes staff ajoutés en participants : ${insertedCount}`);
        console.log(`- Comptes staff existants mis à jour en participants : ${updatedCount}`);
        console.log(`- Badges e-mails envoyés avec succès : ${emailsSentCount} ✅`);
        console.log(`- Échecs d'envois e-mails : ${emailsFailedCount} ❌`);
        console.log('========================================\n');

    } catch (error) {
        console.error('Une erreur critique est survenue :', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
