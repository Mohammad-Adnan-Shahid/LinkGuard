export const CAESAR_DEFAULT_SHIFT = 7;

export function caesarEncrypt(text: string, shift: number = CAESAR_DEFAULT_SHIFT): string {
  const normalizedShift = ((shift % 26) + 26) % 26;

  return text
    .split("")
    .map((char) => {
      const code = char.charCodeAt(0);

      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + normalizedShift) % 26) + 65);
      }

      if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 + normalizedShift) % 26) + 97);
      }

      if (code >= 48 && code <= 57) {
        return String.fromCharCode(((code - 48 + normalizedShift) % 10) + 48);
      }

      return char;
    })
    .join("");
}

export function caesarDecrypt(text: string, shift: number = CAESAR_DEFAULT_SHIFT): string {
  return caesarEncrypt(text, 26 - (shift % 26));
}

export function vigenereEncrypt(text: string, key: string): string {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (cleanKey.length === 0) return text;

  let result = "";
  let keyIndex = 0;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const code = char.charCodeAt(0);

    if (code >= 65 && code <= 90) {
      const keyCode = cleanKey.charCodeAt(keyIndex % cleanKey.length) - 65;
      result += String.fromCharCode(((code - 65 + keyCode) % 26) + 65);
      keyIndex++;
    } else if (code >= 97 && code <= 122) {
      const keyCode = cleanKey.charCodeAt(keyIndex % cleanKey.length) - 65;
      result += String.fromCharCode(((code - 97 + keyCode) % 26) + 97);
      keyIndex++;
    } else if (code >= 48 && code <= 57) {
      const keyCode = cleanKey.charCodeAt(keyIndex % cleanKey.length) - 65;
      result += String.fromCharCode(((code - 48 + keyCode) % 10) + 48);
      keyIndex++;
    } else {
      result += char;
    }
  }

  return result;
}

export function vigenereDecrypt(text: string, key: string): string {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (cleanKey.length === 0) return text;

  const decryptKey = cleanKey
    .split("")
    .map((c) => String.fromCharCode(((26 - (c.charCodeAt(0) - 65)) % 26) + 65))
    .join("");

  return vigenereEncrypt(text, decryptKey);
}

export interface CipherComparison {
  algorithm: string;
  security: "very_low" | "low" | "medium";
  description: string;
  uses: string;
  brokenBy: string;
}

export const CIPHER_INFO: CipherComparison[] = [
  {
    algorithm: "Caesar Cipher",
    security: "very_low",
    description:
      "Simplest substitution cipher. Each character is shifted by a fixed number of positions.",
    uses:       "Education/demo, used for secret messages in ancient Rome",
    brokenBy: "Brute force (sirf 25 possible shifts), frequency analysis",
  },
  {
    algorithm: "Vigenère Cipher",
    security: "low",
    description:
      "Improved version of Caesar. Uses a keyword to apply a different shift for each character.",
    uses: "16th century se early 20th century tak military use",
    brokenBy:       "Kasiski examination, frequency analysis (cracked by Friedrich Kasiski in 1863)",
  },
  {
    algorithm: "Bcrypt + JWT (Actual Secure)",
    security: "medium",
    description:
      "Modern password hashing + JSON Web Tokens with HMAC-SHA256 signature.",
    uses: "Production web applications, actual secure authentication",
    brokenBy:
      "Not practically breakable with proper implementation (brute force too slow, cryptographic signature verifiable)",
  },
];

export function visualizeShift(char: string, shift: number): { original: string; encrypted: string; shiftAmount: number }[] {
  const result: { original: string; encrypted: string; shiftAmount: number }[] = [];
  const normalizedShift = ((shift % 26) + 26) % 26;

  for (let i = 0; i < char.length; i++) {
    const c = char[i];
    const code = c.charCodeAt(0);

    if (code >= 65 && code <= 90) {
      result.push({
        original: c,
        encrypted: String.fromCharCode(((code - 65 + normalizedShift) % 26) + 65),
        shiftAmount: normalizedShift,
      });
    } else if (code >= 97 && code <= 122) {
      result.push({
        original: c,
        encrypted: String.fromCharCode(((code - 97 + normalizedShift) % 26) + 97),
        shiftAmount: normalizedShift,
      });
    } else {
      result.push({
        original: c,
        encrypted: c,
        shiftAmount: 0,
      });
    }
  }

  return result;
}
