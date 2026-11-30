const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateStudentRegistration = (data) => {
  const errors = [];
  const { firstName, lastName, email, password, confirmPassword, agreedToTerms } = data;
  const allowedDomain = (process.env.ALLOWED_STUDENT_DOMAIN || "std.uwu.ac.lk").toLowerCase();

  if (!firstName || !firstName.trim()) {
    errors.push("First name is required.");
  }
  if (!lastName || !lastName.trim()) {
    errors.push("Last name is required.");
  }
  if (!email || !emailRegex.test(email)) {
    errors.push("A valid university email address is required.");
  } else if (!email.toLowerCase().endsWith(`@${allowedDomain}`)) {
    errors.push(`Student registration requires a @${allowedDomain} email address.`);
  }
  if (!password || password.length < 8) {
    errors.push("Password must be at least 8 characters long.");
  }
  if (password !== confirmPassword) {
    errors.push("Passwords do not match.");
  }
  if (agreedToTerms !== true) {
    errors.push("You must agree to the Terms and Conditions and Privacy Policy.");
  }

  return errors;
};

export const validateProviderRegistration = (data) => {
  const errors = [];
  const { businessName, contactPerson, email, password, confirmPassword, agreedToTerms } = data;

  if (!businessName || !businessName.trim()) {
    errors.push("Provider / Business name is required.");
  }
  if (!contactPerson || !contactPerson.trim()) {
    errors.push("Contact person name is required.");
  }
  if (!email || !emailRegex.test(email)) {
    errors.push("A valid email address is required.");
  }
  if (!password || password.length < 8) {
    errors.push("Password must be at least 8 characters long.");
  }
  if (password !== confirmPassword) {
    errors.push("Passwords do not match.");
  }
  if (agreedToTerms !== true) {
    errors.push("You must agree to the Terms and Conditions and Privacy Policy.");
  }

  return errors;
};

export const validateLogin = (data) => {
  const errors = [];
  const { email, password } = data;

  if (!email || !emailRegex.test(email)) {
    errors.push("Please enter a valid email address.");
  }
  if (!password) {
    errors.push("Password is required.");
  }

  return errors;
};