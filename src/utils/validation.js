/**
 * Validation utilities for form inputs
 */

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePassword = (password) => {
  // At least 6 characters
  return password && password.length >= 6;
};

export const validateUsername = (username) => {
  // 3-20 characters, alphanumeric and underscore
  const regex = /^[a-zA-Z0-9_]{3,20}$/;
  return regex.test(username);
};

export const validateMessage = (message) => {
  return message && message.trim().length > 0 && message.trim().length <= 5000;
};

export const validateLoginForm = (formData) => {
  const errors = {};

  if (!formData.email) {
    errors.email = "Email is required";
  } else if (!validateEmail(formData.email)) {
    errors.email = "Invalid email format";
  }

  if (!formData.password) {
    errors.password = "Password is required";
  } else if (!validatePassword(formData.password)) {
    errors.password = "Password must be at least 6 characters";
  }

  return errors;
};

export const validateRegisterForm = (formData) => {
  const errors = {};

  if (!formData.username) {
    errors.username = "Username is required";
  } else if (!validateUsername(formData.username)) {
    errors.username =
      "Username must be 3-20 characters (letters, numbers, underscore)";
  }

  if (!formData.email) {
    errors.email = "Email is required";
  } else if (!validateEmail(formData.email)) {
    errors.email = "Invalid email format";
  }

  if (!formData.password) {
    errors.password = "Password is required";
  } else if (!validatePassword(formData.password)) {
    errors.password = "Password must be at least 6 characters";
  }

  return errors;
};

/**
 * Sanitization utilities
 */

export const sanitizeInput = (input) => {
  return input
    .replace(/[<>]/g, "") // Remove HTML tags
    .trim();
};

export const sanitizeMessage = (message) => {
  return sanitizeInput(message);
};
