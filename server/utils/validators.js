const { body } = require('express-validator');

const emailRule = body('email')
  .trim()
  .isEmail()
  .withMessage('Valid email is required')
  .normalizeEmail();

const passwordRule = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters');

const confirmPasswordRule = body('confirmPassword').custom((value, { req }) => {
  if (value !== req.body.password) throw new Error('Passwords do not match');
  return true;
});

const termsRule = body('acceptedTerms')
  .custom((v) => v === true || v === 'true')
  .withMessage('You must agree to the Terms and Conditions and Privacy Policy');

exports.studentRegisterRules = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  emailRule,
  passwordRule,
  confirmPasswordRule,
  termsRule,
];

exports.providerRegisterRules = [
  body('businessName').trim().notEmpty().withMessage('Business name is required'),
  body('contactPerson').trim().notEmpty().withMessage('Contact person is required'),
  emailRule,
  passwordRule,
  confirmPasswordRule,
  termsRule,
];

exports.loginRules = [
  emailRule,
  body('password').notEmpty().withMessage('Password is required'),
];

exports.forgotPasswordRules = [emailRule];

exports.googleProfileRules = [
  body('role')
    .isIn(['student', 'service_provider'])
    .withMessage('Role must be student or service_provider'),
];

exports.refreshRules = [
  body('refreshToken').notEmpty().withMessage('Refresh token is required'),
];

exports.resetPasswordRules = [
  body('accessToken').notEmpty().withMessage('Reset token is required'),
  passwordRule,
  confirmPasswordRule,
];