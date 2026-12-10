const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const twoFactorController = require('../controllers/twoFactorController');
const { authMiddleware } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { 
    loginSchema, 
    changePasswordSchema,
    twoFactorVerifySchema,
    twoFactorAuthenticateSchema 
} = require('../utils/validation');

router.post('/login', validate(loginSchema), authController.login);
router.post('/change-password', authMiddleware, validate(changePasswordSchema), authController.changePassword);
router.post('/logout', authMiddleware, authController.logout);

// 2FA Routes
router.post('/2fa/setup', authMiddleware, twoFactorController.setup2FA);
router.post('/2fa/verify-enable', authMiddleware, validate(twoFactorVerifySchema), twoFactorController.verifyAndEnable2FA);
router.post('/2fa/authenticate', validate(twoFactorAuthenticateSchema), twoFactorController.authenticate2FA);
router.post('/auth/verify-2fa', validate(twoFactorAuthenticateSchema), twoFactorController.authenticate2FA); // Alias for the specific prompt

module.exports = router;
