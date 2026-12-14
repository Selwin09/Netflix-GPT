export const validateData = (email, password, name) => {
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isPasswordValid = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password);
  const isNameValid = name === undefined || /^[\p{L}\p{M}]+(?:[',. -][\p{L}\p{M}]+)*$/u.test(name.trim());

  if (!isNameValid) return "Name is not valid";
  if (!isEmailValid) return "Email is not valid";
  if (name === undefined ? !password : !isPasswordValid) return "Password is not valid";

  return null;
};
