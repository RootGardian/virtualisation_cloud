const express = require('express');
const router = express.Router();
const participantController = require('../controllers/participantController');
const settingsController = require('../controllers/settingsController');
const { authMiddleware, isAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { 
    registrationSchema, 
    lookupSchema, 
    otpRequestSchema, 
    otpVerifySchema 
} = require('../utils/validation');

// Public
router.get('/settings', settingsController.getPublicSettings);
router.post('/register', validate(registrationSchema), participantController.register);

// Protected (Web or App scan & Staff Operations)
router.get('/admin/participants', authMiddleware, participantController.getAll);
router.post('/admin/checkin/:token', authMiddleware, participantController.checkIn);
router.get('/admin/stats', authMiddleware, participantController.stats);
router.post('/staff/issue-badge', authMiddleware, participantController.issueStaffBadge);
router.post('/staff/resend-badge/:id', authMiddleware, participantController.resendStaffBadge);

// Self-service correction
router.post('/register/lookup', validate(lookupSchema), participantController.lookup);
router.post('/register/update', validate(registrationSchema), participantController.updateParticipant);

// OTP System
router.post('/otp/request', validate(otpRequestSchema), participantController.requestOTP);
router.post('/otp/verify', validate(otpVerifySchema), participantController.verifyOTP);

// Admin Actions
router.patch('/admin/participants/:id/status', authMiddleware, isAdmin, participantController.updateStatus);


module.exports = router;

