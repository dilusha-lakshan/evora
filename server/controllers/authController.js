const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { createAuthClient, supabaseAdmin } = require('../config/supabase');

const studentDomain = () =>
  (process.env.STUDENT_EMAIL_DOMAIN || 'std.uwu.ac.lk').toLowerCase();

// ---------- helper: create the Supabase user ----------
const createSupabaseUser = async (email, password) => {
  const { data, error } = await createAuthClient().auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${process.env.CLIENT_URL}/login` },
  });
  if (error) throw new AppError(error.message, 400);

  // Supabase hides "already registered" by returning an empty identities list
  if (data.user?.identities?.length === 0) {
    throw new AppError('This email is already registered', 409);
  }
  return data.user;
};

// ---------- helper: save profile, rollback Supabase user if it fails ----------
const saveProfile = async (supabaseUser, profileData) => {
  try {
    return await User.create({ supabaseId: supabaseUser.id, ...profileData });
  } catch (err) {
    await supabaseAdmin.auth.admin.deleteUser(supabaseUser.id);
    throw err;
  }
};

// POST /api/auth/register/student
exports.registerStudent = catchAsync(async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  if (!email.toLowerCase().endsWith(`@${studentDomain()}`)) {
    throw new AppError(`Please use your university email (@${studentDomain()})`, 400);
  }

  const supabaseUser = await createSupabaseUser(email, password);
  await saveProfile(supabaseUser, {
    role: 'student',
    firstName,
    lastName,
    email,
    acceptedTerms: true,
  });

  res.status(201).json({
    success: true,
    message: 'Account created. Check your email to verify your account.',
  });
});

// POST /api/auth/register/service-provider
exports.registerServiceProvider = catchAsync(async (req, res) => {
  const { businessName, contactPerson, email, password } = req.body;

  const supabaseUser = await createSupabaseUser(email, password);
  await saveProfile(supabaseUser, {
    role: 'service_provider',
    businessName,
    contactPerson,
    email,
    acceptedTerms: true,
  });

  res.status(201).json({
    success: true,
    message: 'Account created. Check your email to verify your account.',
  });
});

// POST /api/auth/login
exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await createAuthClient().auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.code === 'email_not_confirmed') {
      throw new AppError('Please verify your email first', 403);
    }
    throw new AppError('Invalid email or password', 401);
  }

  const user = await User.findOne({ supabaseId: data.user.id });
  if (!user || !user.isActive) throw new AppError('Account not available', 403);

  user.lastLoginAt = new Date();
  await user.save();

  res.json({
    success: true,
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    user: user.toSafeObject(),
  });
});

// POST /api/auth/google-profile   (Authorization: Bearer <token>, body: { role })
// Frontend does Google login with Supabase, then calls this to create the profile
exports.googleProfile = catchAsync(async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new AppError('Not authenticated', 401);

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) throw new AppError('Invalid or expired token', 401);

  const { role } = req.body;
  const email = data.user.email.toLowerCase();

  let user = await User.findOne({ supabaseId: data.user.id });

  // Same email registered before? link it
  if (!user) {
    user = await User.findOne({ email });
    if (user) {
      user.supabaseId = data.user.id;
    }
  }

  if (!user) {
    if (role === 'student' && !email.endsWith(`@${studentDomain()}`)) {
      throw new AppError(`Students must use their university email (@${studentDomain()})`, 400);
    }

    const fullName = data.user.user_metadata?.full_name || '';
    user = new User({
      supabaseId: data.user.id,
      role,
      email,
      avatar: data.user.user_metadata?.avatar_url,
      acceptedTerms: true,
      ...(role === 'student'
        ? {
            firstName: fullName.split(' ')[0],
            lastName: fullName.split(' ').slice(1).join(' '),
          }
        : { businessName: fullName, contactPerson: fullName }),
    });
  }

  if (!user.isActive) throw new AppError('Your account has been deactivated', 403);

  user.lastLoginAt = new Date();
  await user.save();

  res.json({ success: true, user: user.toSafeObject() });
});

// POST /api/auth/refresh   body: { refreshToken }
exports.refresh = catchAsync(async (req, res) => {
  const { data, error } = await createAuthClient().auth.refreshSession({
    refresh_token: req.body.refreshToken,
  });
  if (error || !data.session) throw new AppError('Session expired. Please sign in again.', 401);

  res.json({
    success: true,
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
  });
});

// POST /api/auth/forgot-password   body: { email }
exports.forgotPassword = catchAsync(async (req, res) => {
  await createAuthClient().auth.resetPasswordForEmail(req.body.email, {
    redirectTo: `${process.env.CLIENT_URL}/reset-password`,
  });

  // Same response either way (don't reveal which emails exist)
  res.json({
    success: true,
    message: 'If the account exists, a password reset link has been sent',
  });
});

// POST /api/auth/resend-verification   body: { email }
exports.resendVerification = catchAsync(async (req, res) => {
  await createAuthClient().auth.resend({
    type: 'signup',
    email: req.body.email,
    options: { emailRedirectTo: `${process.env.CLIENT_URL}/login` },
  });

  // Same response either way (don't reveal which emails exist)
  res.json({
    success: true,
    message: 'If the account is unverified, a new verification email has been sent',
  });
});

// POST /api/auth/reset-password   body: { accessToken, password, confirmPassword }
// accessToken comes from the reset-email link (URL hash: #access_token=...&type=recovery)
exports.resetPassword = catchAsync(async (req, res) => {
  const { accessToken, password } = req.body;

  // Who owns this reset token?
  const { data, error } = await supabaseAdmin.auth.getUser(accessToken);
  if (error || !data.user) {
    throw new AppError('Reset link is invalid or expired', 400);
  }

  // Set the new password
  const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
    data.user.id,
    { password }
  );
  if (updateError) throw new AppError(updateError.message, 400);

  res.json({ success: true, message: 'Password updated. Please sign in.' });
});

// GET /api/auth/me
exports.getMe = (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
};

// POST /api/auth/logout
// Supabase sessions live on the frontend: it calls supabase.auth.signOut()
exports.logout = (req, res) => {
  res.json({ success: true, message: 'Logged out' });
};