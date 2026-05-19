/**
 * Caesar Cipher Utility
 * Encrypts/decrypts text by shifting alphabetic characters by a fixed amount.
 * Numbers, symbols, @, and . are preserved unchanged.
 */

export const SHIFT_KEY = parseInt(process.env.CAESAR_SHIFT || "7", 10);

/**
 * Encrypt text using Caesar cipher.
 * @param text  Plain text to encrypt
 * @param shift Number of positions to shift (default: SHIFT_KEY)
 */
export function caesarEncrypt(text: string, shift: number = SHIFT_KEY): string {
  return text
    .split("")
    .map((char) => shiftChar(char, shift))
    .join("");
}

/**
 * Decrypt text using Caesar cipher.
 * @param text  Encrypted text
 * @param shift Number of positions originally used to encrypt (default: SHIFT_KEY)
 */
export function caesarDecrypt(text: string, shift: number = SHIFT_KEY): string {
  return caesarEncrypt(text, 26 - (shift % 26));
}

function shiftChar(char: string, shift: number): string {
  const code = char.charCodeAt(0);

  // Uppercase A–Z  (65–90)
  if (code >= 65 && code <= 90) {
    return String.fromCharCode(((code - 65 + shift) % 26) + 65);
  }

  // Lowercase a–z  (97–122)
  if (code >= 97 && code <= 122) {
    return String.fromCharCode(((code - 97 + shift) % 26) + 97);
  }

  // Non-alpha characters stay unchanged
  return char;
}
