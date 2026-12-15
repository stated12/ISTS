const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
export function newReference(now = new Date(), rand: (n: number) => Uint8Array = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n))): string {
  const b = rand(6);
  let s = "";
  for (let i = 0; i < 6; i++) s += CHARS[b[i] % CHARS.length];
  return `ISTS-${now.getUTCFullYear()}-${s}`;
}
export const REF_PATTERN = /^ISTS-\d{4}-[A-HJ-NP-Z2-9]{6}$/;
