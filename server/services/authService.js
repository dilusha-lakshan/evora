import { supabaseAdmin, supabaseClient } from "../config/supabase.js";
import User from "../models/User.js";

const autoConfirm = process.env.AUTO_CONFIRM_EMAIL === "true";

// 1. Register Student (/register/student)
export const registerStudentService = async ({
  firstName,
  lastName,
  email,
  password,
  agreedToTerms,
}) => {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: normalizedEmail,
    password,
    email_confirm: autoConfirm,
    user_metadata: {
      role: "student",
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    },
  });

  if (authError) {
    const error = new Error(authError.message);
    error.statusCode = 400;
    throw error;
  }

  try {
    const newUser = await User.create({
      supabaseId: authData.user.id,
      email: normalizedEmail,
      role: "student",
      authProvider: "email",
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      agreedToTerms,
    });

    let session = null;
    if (autoConfirm) {
      const { data: loginData } = await supabaseClient.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (loginData?.session) {
        session = {
          accessToken: loginData.session.access_token,
          refreshToken: loginData.session.refresh_token,
          expiresAt: loginData.session.expires_at,
        };
      }
    }

    return { user: newUser, session };
  } catch (dbError) {
    await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
    throw dbError;
  }
};

// 2. Register Service Provider (/register/service-provider)
export const registerProviderService = async ({
  businessName,
  contactPerson,
  email,
  password,
  agreedToTerms,
}) => {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: normalizedEmail,
    password,
    email_confirm: autoConfirm,
    user_metadata: {
      role: "service_provider",
      businessName: businessName.trim(),
      contactPerson: contactPerson.trim(),
    },
  });

  if (authError) {
    const error = new Error(authError.message);
    error.statusCode = 400;
    throw error;
  }

  try {
    const newUser = await User.create({
      supabaseId: authData.user.id,
      email: normalizedEmail,
      role: "service_provider",
      authProvider: "email",
      businessName: businessName.trim(),
      contactPerson: contactPerson.trim(),
      agreedToTerms,
    });

    let session = null;
    if (autoConfirm) {
      const { data: loginData } = await supabaseClient.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (loginData?.session) {
        session = {
          accessToken: loginData.session.access_token,
          refreshToken: loginData.session.refresh_token,
          expiresAt: loginData.session.expires_at,
        };
      }
    }

    return { user: newUser, session };
  } catch (dbError) {
    await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
    throw dbError;
  }
};

// 3. Sign In (/login)
export const loginUserService = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error || !data?.user || !data?.session) {
    const err = new Error(error?.message || "Invalid email or password.");
    err.statusCode = 401;
    throw err;
  }

  const userProfile = await User.findOne({ supabaseId: data.user.id });

  if (!userProfile) {
    const err = new Error("Account authenticated, but user profile is missing.");
    err.statusCode = 404;
    throw err;
  }

  return {
    user: userProfile,
    session: {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresAt: data.session.expires_at,
    },
  };
};

// 4. Sync Google OAuth ("Continue with Google" on /register/service-provider)
export const syncOAuthUserService = async ({
  accessToken,
  role = "service_provider",
  businessName,
  contactPerson,
}) => {
  const { data, error } = await supabaseAdmin.auth.getUser(accessToken);

  if (error || !data?.user) {
    const err = new Error("Invalid Google OAuth token.");
    err.statusCode = 401;
    throw err;
  }

  const sbUser = data.user;
  let userProfile = await User.findOne({ supabaseId: sbUser.id });

  if (!userProfile) {
    const fullName = sbUser.user_metadata?.full_name || sbUser.email.split("@")[0];

    userProfile = await User.create({
      supabaseId: sbUser.id,
      email: sbUser.email.toLowerCase(),
      role,
      authProvider: "google",
      businessName: role === "service_provider" ? businessName || fullName : undefined,
      contactPerson: role === "service_provider" ? contactPerson || fullName : undefined,
      firstName: role === "student" ? fullName.split(" ")[0] : undefined,
      lastName: role === "student" ? fullName.split(" ").slice(1).join(" ") || "Student" : undefined,
      agreedToTerms: true,
      isProfileComplete: Boolean(businessName),
    });
  }

  return userProfile;
};

// 5. Forgot Password ("Forgot password?" on /login)
export const forgotPasswordService = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();

  const { error } = await supabaseClient.auth.resetPasswordForEmail(normalizedEmail, {
    redirectTo: `${process.env.CLIENT_URL}/reset-password`,
  });

  if (error) {
    const err = new Error(error.message);
    err.statusCode = 400;
    throw err;
  }
};