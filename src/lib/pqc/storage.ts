export function shouldStorePrivateKeys(): boolean {
  return process.env.PQC_STORE_PRIVATE_KEYS === "1";
}

export function maybePrivateKey(secretKeyB64: string | undefined): string | null {
  if (!secretKeyB64 || !shouldStorePrivateKeys()) return null;
  return secretKeyB64;
}
