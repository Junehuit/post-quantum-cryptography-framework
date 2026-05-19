import { sha256 } from "@noble/hashes/sha256";
import { getSigner, isSignAlgorithm } from "@/lib/pqc/algorithms";
import { fromBase64, toBase64 } from "@/lib/encoding";

export function digestMessage(message: string): string {
  const bytes = new TextEncoder().encode(message);
  return toBase64(sha256(bytes));
}

export function generateSignKeypair(algorithm: string) {
  if (!isSignAlgorithm(algorithm)) throw new Error(`unsupported_sign_algorithm: ${algorithm}`);
  const signer = getSigner(algorithm);
  const { publicKey, secretKey } = signer.keygen();
  return {
    algorithm,
    publicKeyB64: toBase64(publicKey),
    secretKeyB64: toBase64(secretKey),
    publicKeyLength: publicKey.length,
    secretKeyLength: secretKey.length,
  };
}

export function signMessage(params: { algorithm: string; message: string; secretKeyB64: string }) {
  if (!isSignAlgorithm(params.algorithm)) {
    throw new Error(`unsupported_sign_algorithm: ${params.algorithm}`);
  }
  const signer = getSigner(params.algorithm);
  const secretKey = fromBase64(params.secretKeyB64);
  const msg = new TextEncoder().encode(params.message);
  const signature = signer.sign(msg, secretKey);
  return {
    signatureB64: toBase64(signature),
    messageDigest: digestMessage(params.message),
  };
}

export function verifyMessage(params: {
  algorithm: string;
  message: string;
  signatureB64: string;
  publicKeyB64: string;
}) {
  if (!isSignAlgorithm(params.algorithm)) {
    throw new Error(`unsupported_sign_algorithm: ${params.algorithm}`);
  }
  const signer = getSigner(params.algorithm);
  const signature = fromBase64(params.signatureB64);
  const publicKey = fromBase64(params.publicKeyB64);
  const msg = new TextEncoder().encode(params.message);
  const verified = signer.verify(signature, msg, publicKey);
  return {
    verified,
    messageDigest: digestMessage(params.message),
  };
}
