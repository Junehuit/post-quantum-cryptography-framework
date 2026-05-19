import { ml_kem512, ml_kem768, ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa44, ml_dsa65, ml_dsa87 } from "@noble/post-quantum/ml-dsa.js";
import type { KEM } from "@noble/post-quantum/utils.js";
import type { DSA } from "@noble/post-quantum/ml-dsa.js";

export const KEM_ALGORITHMS = ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"] as const;
export type KemAlgorithm = (typeof KEM_ALGORITHMS)[number];

export const SIGN_ALGORITHMS = ["ML-DSA-44", "ML-DSA-65", "ML-DSA-87"] as const;
export type SignAlgorithm = (typeof SIGN_ALGORITHMS)[number];

const kemMap: Record<KemAlgorithm, KEM> = {
  "ML-KEM-512": ml_kem512,
  "ML-KEM-768": ml_kem768,
  "ML-KEM-1024": ml_kem1024,
};

const signMap: Record<SignAlgorithm, DSA> = {
  "ML-DSA-44": ml_dsa44,
  "ML-DSA-65": ml_dsa65,
  "ML-DSA-87": ml_dsa87,
};

export function getKem(algorithm: string): KEM {
  if (!(algorithm in kemMap)) {
    throw new Error(`unsupported_kem_algorithm: ${algorithm}`);
  }
  return kemMap[algorithm as KemAlgorithm];
}

export function getSigner(algorithm: string): DSA {
  if (!(algorithm in signMap)) {
    throw new Error(`unsupported_sign_algorithm: ${algorithm}`);
  }
  return signMap[algorithm as SignAlgorithm];
}

export function isKemAlgorithm(value: string): value is KemAlgorithm {
  return (KEM_ALGORITHMS as readonly string[]).includes(value);
}

export function isSignAlgorithm(value: string): value is SignAlgorithm {
  return (SIGN_ALGORITHMS as readonly string[]).includes(value);
}
