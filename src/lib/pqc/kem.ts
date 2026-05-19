import { sha256 } from "@noble/hashes/sha256";
import { getKem, isKemAlgorithm } from "@/lib/pqc/algorithms";
import { fromBase64, toBase64 } from "@/lib/encoding";

export function hashSharedSecret(secret: Uint8Array): string {
  return toBase64(sha256(secret));
}

export function generateKemKeypair(algorithm: string) {
  if (!isKemAlgorithm(algorithm)) throw new Error(`unsupported_kem_algorithm: ${algorithm}`);
  const kem = getKem(algorithm);
  const { publicKey, secretKey } = kem.keygen();
  return {
    algorithm,
    publicKeyB64: toBase64(publicKey),
    secretKeyB64: toBase64(secretKey),
    publicKeyLength: publicKey.length,
    secretKeyLength: secretKey.length,
  };
}

export function encapsulateKem(params: {
  algorithm: string;
  publicKeyB64: string;
  messageB64?: string;
}) {
  if (!isKemAlgorithm(params.algorithm)) {
    throw new Error(`unsupported_kem_algorithm: ${params.algorithm}`);
  }
  const kem = getKem(params.algorithm);
  const publicKey = fromBase64(params.publicKeyB64);
  const message = params.messageB64 ? fromBase64(params.messageB64) : undefined;
  const { cipherText, sharedSecret } = kem.encapsulate(publicKey, message);
  return {
    ciphertextB64: toBase64(cipherText),
    sharedSecretB64: toBase64(sharedSecret),
    sharedSecretHash: hashSharedSecret(sharedSecret),
  };
}

export function decapsulateKem(params: {
  algorithm: string;
  ciphertextB64: string;
  secretKeyB64: string;
}) {
  if (!isKemAlgorithm(params.algorithm)) {
    throw new Error(`unsupported_kem_algorithm: ${params.algorithm}`);
  }
  const kem = getKem(params.algorithm);
  const cipherText = fromBase64(params.ciphertextB64);
  const secretKey = fromBase64(params.secretKeyB64);
  const sharedSecret = kem.decapsulate(cipherText, secretKey);
  return {
    sharedSecretB64: toBase64(sharedSecret),
    sharedSecretHash: hashSharedSecret(sharedSecret),
  };
}
