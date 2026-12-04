const router = require('express').Router();
const auth = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const v = require('../utils/validators');

router.post('/register/student', v.studentRegisterRules, validate, auth.registerStudent);
router.post('/register/service-provider', v.providerRegisterRules, validate, auth.registerServiceProvider);
router.post('/login', v.loginRules, validate, auth.login);
router.post('/google-profile', v.googleProfileRules, validate, auth.googleProfile);
router.post('/refresh', v.refreshRules, validate, auth.refresh);
router.post('/forgot-password', v.forgotPasswordRules, validate, auth.forgotPassword);
router.post('/resend-verification', v.forgotPasswordRules, validate, auth.resendVerification);
router.post('/reset-password', v.resetPasswordRules, validate, auth.resetPassword)


router.get('/me', protect, auth.getMe);
router.post('/logout', auth.logout);

module.exports = router;