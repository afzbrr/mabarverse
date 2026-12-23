// SHA-256 hex digest of the owner password. Plaintext is never stored in code.
const OWNER_PASSWORD_SHA256 =
  'b7509bcddc2f26a6851ef997031e4009e1bb0f09cb4f82d2c769842edb93a3b4';

export function isReservedOwnerName(name: string): boolean {
  return name.trim().toLowerCase() === 'faiz';
}

async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyOwnerPassword(candidate: string): Promise<boolean> {
  try {
    const hash = await sha256Hex(candidate);
    return hash === OWNER_PASSWORD_SHA256;
  } catch {
    return false;
  }
}
