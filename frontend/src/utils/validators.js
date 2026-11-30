export const languages = ["Kannada", "English", "Hindi", "Telugu", "Tamil", "Marathi"];

export function validateLogin({ email, password }) {
  const errors = {};
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

export function validateSignup(v) {
  const errors = {};
  const digits = v.phone.replace(/\D/g, "");
  if (!v.role) errors.role = "Choose Farmer or Buyer.";
  if (v.name.trim().length < 2) errors.name = "Enter your full name.";
  if (digits.length < 10 || !/^[6-9]/.test(digits.slice(-10)))
    errors.phone = "Enter a valid 10-digit Indian mobile number.";
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) errors.email = "Enter a valid email address.";
  if (v.password.length < 8) errors.password = "Password must be at least 8 characters.";
  else if (!/\d/.test(v.password) || !/[A-Za-z]/.test(v.password))
    errors.password = "Use both letters and numbers.";
  if (v.confirm !== v.password) errors.confirm = "Passwords do not match.";
  if (v.location.trim().length < 2) errors.location = "Enter your village, town or city.";
  if (!v.language) errors.language = "Choose a language.";
  return errors;
}