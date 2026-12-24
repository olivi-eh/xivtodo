function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (const b of bytes) {
    out += b.toString(16).padStart(2, "0");
  }
  return out;
}

/**
 * Generates a cryptographically secure 256-bit opaque session token.
 */
export function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

/**
 * Generates an immutable per-user Lodestone bio verification claim code.
 */
export function generateClaimCode(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return `xivtodo-${bytesToBase64Url(bytes)}`;
}

/**
 * Computes lowercase hex SHA-256 digest using Web Crypto.
 */
export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToHex(new Uint8Array(digest));
}

/**
 * Derives a short human-readable device label from a User-Agent header.
 */
export function parseDeviceLabel(userAgent: string | null | undefined): string {
  if (!userAgent) return "Unknown device";

  let browser = "Browser";
  if (/Edg\//i.test(userAgent)) browser = "Edge";
  else if (/Firefox\//i.test(userAgent)) browser = "Firefox";
  else if (/Chrome\//i.test(userAgent) && !/Chromium\//i.test(userAgent)) browser = "Chrome";
  else if (/Safari\//i.test(userAgent) && !/Chrome\//i.test(userAgent)) browser = "Safari";

  let os = "Unknown OS";
  if (/iPhone|iPad|iPod/i.test(userAgent)) os = "iOS";
  else if (/Android/i.test(userAgent)) os = "Android";
  else if (/Mac OS X|Macintosh/i.test(userAgent)) os = "macOS";
  else if (/Windows/i.test(userAgent)) os = "Windows";
  else if (/Linux/i.test(userAgent)) os = "Linux";

  return `${browser} on ${os}`;
}
