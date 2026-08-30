export const MIN_PASSWORD_LENGTH = 6

export function isPasswordValid(password) {
  return Boolean(password) && password.length >= MIN_PASSWORD_LENGTH
}
