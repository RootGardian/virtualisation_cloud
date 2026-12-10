const prisma = require('../db');
const { sendReminderEmail } = require('./mailer');

/**
 * Sends a reminder email to all participants and admins (staff)
 * to be triggered 2 days before the event (April 30th).
 */
const sendAllReminders = async () => {
    console.log('[REMINDERS] Starting global reminder process...');
    
    try {
        // 1. Fetch all participants
        const participants = await prisma.participant.findMany({
            where: { registrationStatus: 'confirmed' }
        });
        
        // 2. Fetch all admins (Staff & SuperAdmins)
        const admins = await prisma.admin.findMany();
        
        console.log(`[REMINDERS] Found ${participants.length} participants and ${admins.length} admins.`);

        // 3. Send to participants
        for (const p of participants) {
            try {
                await sendReminderEmail(p.email, `${p.prenom} ${p.nom}`, p.categorieBadge);
                await new Promise(resolve => setTimeout(resolve, 100)); // Rate limit protection
            } catch (err) {
                console.error(`[REMINDERS] Failed to send to participant ${p.email}:`, err.message);
            }
        }

        // 4. Send to staff/admins
        for (const a of admins) {
            try {
                await sendReminderEmail(a.email, a.name, a.role === 'admin' ? 'Staff' : 'SuperAdmin');
                await new Promise(resolve => setTimeout(resolve, 100)); // Rate limit protection
            } catch (err) {
                console.error(`[REMINDERS] Failed to send to admin ${a.email}:`, err.message);
            }
        }

        console.log('[REMINDERS] Global reminder process completed.');
    } catch (error) {
        console.error('[REMINDERS] Critical error in reminder process:', error);
    }
};

const sendEncouragementToStaff = async () => {
    console.log('[REMINDERS] Starting encouragement email process for staff/admins...');
    const { sendEncouragementEmail } = require('./mailer');
    
    try {
        // Fetch all admins and staff
        const admins = await prisma.admin.findMany();
        const staff = await prisma.staff.findMany();
        
        const allRecipients = [
            ...admins.map(a => ({ email: a.email, name: a.name })),
            ...staff.map(s => ({ email: s.email, name: s.name }))
        ];
        
        console.log(`[REMINDERS] Found ${allRecipients.length} admins and staff to encourage.`);

        for (const recipient of allRecipients) {
            try {
                await sendEncouragementEmail(recipient.email, recipient.name);
                await new Promise(resolve => setTimeout(resolve, 100)); // Rate limit protection
            } catch (err) {
                console.error(`[REMINDERS] Failed to send encouragement to ${recipient.email}:`, err.message);
            }
        }

        console.log('[REMINDERS] Encouragement email process completed.');
    } catch (error) {
        console.error('[REMINDERS] Critical error in encouragement process:', error);
    }
};

module.exports = { sendAllReminders, sendEncouragementToStaff };
