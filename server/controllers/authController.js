import {
  validateStudentRegistration,
  validateProviderRegistration,
  validateLogin,
} from "../utils/validators.js";
import {
  registerStudentService,
  registerProviderService,
  loginUserService,
  syncOAuthUserService,
  forgotPasswordService,
} from "../services/authService.js";

// @desc    Register a new Student
// @route   POST /api/auth/register/student
export const registerStudent = async (req, res, next) => {
  try {
    const errors = validateStudentRegistration(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const result = await registerStudentService(req.body);

    res.status(201).json({
      success: true,
      message: "Student account created successfully.",
      data: result,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// @desc    Register a new Service Provider
// @route   POST /api/auth/register/service-provider
export const registerServiceProvider = async (req, res, next) => {
  try {
    const errors = validateProviderRegistration(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const result = await registerProviderService(req.body);

    res.status(201).json({
      success: true,
      message: "Service provider account created successfully.",
      data: result,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// @desc    Sign in user (Student or Service Provider)
// @route   POST /api/auth/login
export const loginUser = async (req, res, next) => {
  try {
    const errors = validateLogin(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const result = await loginUserService(req.body);

    res.status(200).json({
      success: true,
      message: "Signed in successfully.",
      data: result,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// @desc    Sync Google OAuth login/registration with MongoDB
// @route   POST /api/auth/oauth/sync
export const syncOAuthUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.body.accessToken;

    if (!accessToken) {
      return res.status(400).json({ success: false, message: "Access token is required." });
    }

    const user = await syncOAuthUserService({
      accessToken,
      role: req.body.role || "service_provider",
      businessName: req.body.businessName,
      contactPerson: req.body.contactPerson,
    });

    res.status(200).json({
      success: true,
      message: "OAuth profile synced successfully.",
      data: { user },
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// @desc    Send password reset email via Supabase
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email address is required." });
    }

    await forgotPasswordService(email);

    res.status(200).json({
      success: true,
      message: "Password reset link sent to your email.",
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// @desc    Get currently logged-in user profile
// @route   GET /api/auth/me
export const getCurrentUser = async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
};