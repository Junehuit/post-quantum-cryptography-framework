import { describe, expect, it } from "vitest";
import { generateKemKeypair, encapsulateKem, decapsulateKem } from "@/lib/pqc/kem";
import { generateSignKeypair, signMessage, verifyMessage } from "@/lib/pqc/signatures";

describe("ML-KEM round-trip", () => {
  it("ML-KEM-768 encapsulate and decapsulate match", () => {
    const keys = generateKemKeypair("ML-KEM-768");
    const enc = encapsulateKem({ algorithm: "ML-KEM-768", publicKeyB64: keys.publicKeyB64 });
    const dec = decapsulateKem({
      algorithm: "ML-KEM-768",
      ciphertextB64: enc.ciphertextB64,
      secretKeyB64: keys.secretKeyB64,
    });
    expect(dec.sharedSecretHash).toBe(enc.sharedSecretHash);
  });

  it("ML-KEM-512 works", () => {
    const keys = generateKemKeypair("ML-KEM-512");
    const enc = encapsulateKem({ algorithm: "ML-KEM-512", publicKeyB64: keys.publicKeyB64 });
    const dec = decapsulateKem({
      algorithm: "ML-KEM-512",
      ciphertextB64: enc.ciphertextB64,
      secretKeyB64: keys.secretKeyB64,
    });
    expect(dec.sharedSecretHash).toBe(enc.sharedSecretHash);
  });
});

describe("ML-DSA round-trip", () => {
  it("ML-DSA-65 sign and verify", () => {
    const keys = generateSignKeypair("ML-DSA-65");
    const msg = "test message for pq framework";
    const { signatureB64 } = signMessage({
      algorithm: "ML-DSA-65",
      message: msg,
      secretKeyB64: keys.secretKeyB64,
    });
    const { verified } = verifyMessage({
      algorithm: "ML-DSA-65",
      message: msg,
      signatureB64,
      publicKeyB64: keys.publicKeyB64,
    });
    expect(verified).toBe(true);
  });

  it("ML-DSA-87 rejects tampered message", () => {
    const keys = generateSignKeypair("ML-DSA-87");
    const { signatureB64 } = signMessage({
      algorithm: "ML-DSA-87",
      message: "original",
      secretKeyB64: keys.secretKeyB64,
    });
    const { verified } = verifyMessage({
      algorithm: "ML-DSA-87",
      message: "tampered",
      signatureB64,
      publicKeyB64: keys.publicKeyB64,
    });
    expect(verified).toBe(false);
  });
});
