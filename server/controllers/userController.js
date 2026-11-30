const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// GET /api/users  (admin)   ?role=student&page=1&limit=20
exports.getUsers = catchAsync(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const filter = req.query.role ? { role: req.query.role } : {};

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit),
    users: users.map((u) => u.toSafeObject()),
  });
});

// PATCH /api/users/me
exports.updateMe = catchAsync(async (req, res) => {
  const allowed = ['firstName', 'lastName', 'businessName', 'contactPerson', 'phone'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  await req.user.save();

  res.json({ success: true, user: req.user.toSafeObject() });
});

// PATCH /api/users/:id/status  (admin)   body: { isActive: true | false }
exports.setUserStatus = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: !!req.body.isActive },
    { new: true }
  );
  if (!user) throw new AppError('User not found', 404);

  res.json({ success: true, user: user.toSafeObject() });
});