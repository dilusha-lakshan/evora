import { supabaseAdmin } from "../config/supabase.js";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. No access token provided.",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify JWT directly with Supabase Auth
    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session token.",
      });
    }

    // Load corresponding MongoDB profile
    const userProfile = await User.findOne({ supabaseId: data.user.id });

    if (!userProfile) {
      return res.status(404).json({
        success: false,
        message: "User profile not found in database.",
      });
    }

    req.supabaseUser = data.user;
    req.user = userProfile;
    next();
  } catch (err) {
    next(err);
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(" or ")}.`,
      });
    }
    next();
  };
};