const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/i;

export function validateEmail(email) {
  if (!email?.trim()) return "Email is required";
  if (!EMAIL_RE.test(email.trim())) return "Enter a valid email address";
  return null;
}

export function validateUsername(username) {
  if (!username?.trim()) return "Username is required";
  if (username.trim().length < 3) return "Username must be at least 3 characters";
  return null;
}

export function validatePhone(phone) {
  if (!phone?.trim()) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return "Phone number must be 7–15 digits";
  }
  return null;
}

export function validateWebsite(website) {
  if (!website?.trim()) return null;
  const value = website.trim();
  const withProtocol = value.startsWith("http") ? value : `https://${value}`;
  if (!URL_RE.test(withProtocol)) return "Enter a valid website URL";
  return null;
}

export function validateProfile(profile) {
  const errors = {};
  const u = validateUsername(profile.username);
  if (u) errors.username = u;
  const e = validateEmail(profile.email);
  if (e) errors.email = e;
  const p = validatePhone(profile.phone);
  if (p) errors.phone = p;
  const w = validateWebsite(profile.website);
  if (w) errors.website = w;
  return errors;
}

export function validatePasswordUpdate({
  currentPassword,
  newPassword,
  confirmPassword,
  storedHash,
  hashFn,
}) {
  const errors = {};
  if (storedHash) {
    if (!currentPassword) errors.currentPassword = "Current password is required";
    else if (hashFn(currentPassword) !== storedHash) {
      errors.currentPassword = "Current password is incorrect";
    }
  }
  if (!newPassword || newPassword.length < 8) {
    errors.newPassword = "Password must be at least 8 characters";
  }
  if (newPassword !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}
