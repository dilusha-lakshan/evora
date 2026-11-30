const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { supabaseAdmin } = require('../config/supabase');

// Must be logged in
exports.protect = catchAsync(async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new AppError('Not authenticated', 401);

  // Ask Supabase: who owns this token?
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) throw new AppError('Invalid or expired token', 401);

  // Load the profile from MongoDB
  const user = await User.findOne({ supabaseId: data.user.id });
  if (!user || !user.isActive) {
    throw new AppError('User not found or deactivated', 401);
  }

  req.user = user;
  next();
});

// Role check: authorize('admin'), authorize('student', 'admin') ...
exports.authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }
    next();
  };