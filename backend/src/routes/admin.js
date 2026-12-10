const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const twoFactorController = require('../controllers/twoFactorController');
const settingsController = require('../controllers/settingsController');
const { authMiddleware, isAdmin, isSuperAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { 
    userCreateSchema, 
    passwordResetSchema,
    registrationSchema
} = require('../utils/validation');

router.use(authMiddleware);
router.use(isAdmin);

router.post('/settings', isSuperAdmin, settingsController.updateSettings);

router.get('/export', adminController.exportParticipants);
router.post('/resend-email', adminController.resendEmail);
router.post('/send-team-credentials', adminController.sendTeamCredentials);
router.post('/send-program', adminController.triggerProgramEmail);
router.post('/send-jour-j', adminController.triggerJourJEmail);
router.post('/send-feedback', adminController.triggerFeedbackEmail);
// router.post('/trigger-reminders', isSuperAdmin, adminController.triggerManualReminders);
router.get('/audit-logs', adminController.getAuditLogs);

// Staff management
router.get('/staff', adminController.getStaff);
router.post('/staff', adminController.createStaff);
router.put('/staff/:id', adminController.updateStaff);
router.delete('/staff/:id', adminController.deleteStaff);

// Admin management
router.get('/admins', adminController.getAdmins);
router.post('/admins', adminController.createAdmin);
router.put('/admins/:id', adminController.updateAdmin);
router.delete('/admins/:id', adminController.deleteAdmin);
router.post('/reset-password', adminController.resetUserPassword);
router.put('/participants/:id', adminController.updateParticipant);

// 2FA Management (Super Admin)
router.post('/2fa/reset', isSuperAdmin, twoFactorController.reset2FA);

module.exports = router;
