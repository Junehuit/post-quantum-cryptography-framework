"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CodePanel, CopyTextarea } from "@/components/ui/CodePanel";
import { SelectField, TextareaField } from "@/components/ui/Field";
import { SectionTabs, StepFlow } from "@/components/ui/SectionTabs";

type LabResult = Record<string, unknown>;
type TabId = "kem" | "sign";

export function CryptoLabClient() {
  const [tab, setTab] = useState<TabId>("kem");
  const [kemAlgo, setKemAlgo] = useState("ML-KEM-768");
  const [signAlgo, setSignAlgo] = useState("ML-DSA-65");
  const [message, setMessage] = useState("Hello, post-quantum world.");
  const [kemKeys, setKemKeys] = useState<LabResult | null>(null);
  const [encap, setEncap] = useState<LabResult | null>(null);
  const [decap, setDecap] = useState<LabResult | null>(null);
  const [signKeys, setSignKeys] = useState<LabResult | null>(null);
  const [signed, setSigned] = useState<LabResult | null>(null);
  const [verified, setVerified] = useState<LabResult | null>(null);
  const [secretKeyB64, setSecretKeyB64] = useState("");
  const [ciphertextB64, setCiphertextB64] = useState("");
  const [signatureB64, setSignatureB64] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const kemStep = useMemo(() => {
    if (decap) return 2;
    if (encap || kemKeys) return 1;
    return 0;
  }, [decap, encap, kemKeys]);

  const signStep = useMemo(() => {
    if (verified) return 2;
    if (signed || signKeys) return 1;
    return 0;
  }, [verified, signed, signKeys]);

  async function post(url: string, body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) throw new Error(data.error ?? "request_failed");
    return data;
  }

  async function generateKem() {
    try {
      const data = await post("/api/pqc/kem/generate", { algorithm: kemAlgo, label: "lab-kem" });
      setKemKeys(data);
      setEncap(null);
      setDecap(null);
      if (data.secretKeyB64) setSecretKeyB64(String(data.secretKeyB64));
    } catch (e) {
      setError(e instanceof Error ? e.message : "kem_generate_failed");
    }
  }

  async function runEncaps() {
    if (!kemKeys?.publicKeyB64 && !kemKeys?.keyId) return;
    try {
      const body: Record<string, unknown> = { algorithm: kemAlgo, peerLabel: "lab-peer" };
      if (kemKeys.keyId) body.keyId = kemKeys.keyId;
      else body.publicKeyB64 = kemKeys.publicKeyB64;
      const data = await post("/api/pqc/kem/encaps", body);
      setEncap(data);
      setCiphertextB64(String(data.ciphertextB64));
    } catch (e) {
      setError(e instanceof Error ? e.message : "encaps_failed");
    }
  }

  async function runDecaps() {
    if (!ciphertextB64 || !secretKeyB64) {
      setError("ciphertext_and_secret_required");
      return;
    }
    try {
      const body: Record<string, unknown> = { algorithm: kemAlgo, ciphertextB64, secretKeyB64 };
      if (kemKeys?.keyId) body.keyId = kemKeys.keyId;
      const data = await post("/api/pqc/kem/decaps", body);
      setDecap(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "decaps_failed");
    }
  }

  async function generateSign() {
    try {
      const data = await post("/api/pqc/sign/generate", { algorithm: signAlgo, label: "lab-sign" });
      setSignKeys(data);
      setSigned(null);
      setVerified(null);
      if (data.secretKeyB64) setSecretKeyB64(String(data.secretKeyB64));
    } catch (e) {
      setError(e instanceof Error ? e.message : "sign_generate_failed");
    }
  }

  async function runSign() {
    if (!secretKeyB64 && !signKeys?.keyId) {
      setError("secret_key_required");
      return;
    }
    try {
      const body: Record<string, unknown> = { message, algorithm: signAlgo };
      if (signKeys?.keyId) body.keyId = signKeys.keyId;
      else body.secretKeyB64 = secretKeyB64;
      const data = await post("/api/pqc/sign", body);
      setSigned(data);
      setSignatureB64(String(data.signatureB64));
    } catch (e) {
      setError(e instanceof Error ? e.message : "sign_failed");
    }
  }

  async function runVerify() {
    if (!signatureB64) {
      setError("signature_required");
      return;
    }
    try {
      const body: Record<string, unknown> = { message, signatureB64, algorithm: signAlgo };
      if (signKeys?.keyId) body.keyId = signKeys.keyId;
      else if (signKeys?.publicKeyB64) body.publicKeyB64 = signKeys.publicKeyB64;
      const data = await post("/api/pqc/verify", body);
      setVerified(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "verify_failed");
    }
  }

  const secretsMatch =
    Boolean(encap?.sharedSecretHash && decap?.sharedSecretHash) &&
    encap?.sharedSecretHash === decap?.sharedSecretHash;

  return (
    <div className="space-y-6">
      <Alert variant="warning">
        Private keys are returned only when <code>PQC_STORE_PRIVATE_KEYS=1</code>. Shared secrets are never
        stored in the database—only a SHA-256 hash for correlation.
      </Alert>

      {error && <Alert variant="error">{error}</Alert>}

      <SectionTabs
        tabs={[
          { id: "kem", label: "ML-KEM" },
          { id: "sign", label: "ML-DSA" },
        ]}
        active={tab}
        onChange={(id) => setTab(id as TabId)}
      />

      {tab === "kem" && (
        <Card className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Key encapsulation</h2>
            <p className="mt-1 text-sm text-foreground-muted">Generate keys, encapsulate, and decapsulate a shared secret.</p>
          </div>

          <StepFlow
            steps={[{ label: "Generate keys" }, { label: "Encapsulate" }, { label: "Decapsulate" }]}
            current={kemStep}
          />

          <div className="flex flex-wrap items-end gap-3">
            <SelectField
              label="Algorithm"
              id="kemAlgo"
              value={kemAlgo}
              onChange={(e) => setKemAlgo(e.target.value)}
              className="min-w-[180px]"
            >
              <option>ML-KEM-512</option>
              <option>ML-KEM-768</option>
              <option>ML-KEM-1024</option>
            </SelectField>
            <Button onClick={generateKem} loading={busy}>
              Generate keypair
            </Button>
            <Button variant="secondary" disabled={busy || !kemKeys} onClick={runEncaps}>
              Encapsulate
            </Button>
            <Button variant="secondary" disabled={busy} onClick={runDecaps}>
              Decapsulate
            </Button>
          </div>

          <div className="space-y-3">
            <CodePanel title="Keypair" data={kemKeys} />
            <CodePanel title="Encapsulation result" data={encap} />
            <CodePanel title="Decapsulation result" data={decap} />
          </div>

          {encap && decap && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium ${
                secretsMatch
                  ? "border-success/30 bg-success-soft text-success"
                  : "border-danger/30 bg-danger-soft text-danger"
              }`}
            >
              {secretsMatch ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              Shared secret hashes {secretsMatch ? "match" : "do not match"}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <CopyTextarea
              label="Secret key (base64, session)"
              value={secretKeyB64}
              onChange={setSecretKeyB64}
              placeholder="Paste secret key for decaps if not stored in DB"
            />
            <CopyTextarea label="Ciphertext (base64)" value={ciphertextB64} onChange={setCiphertextB64} />
          </div>
        </Card>
      )}

      {tab === "sign" && (
        <Card className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Digital signatures</h2>
            <p className="mt-1 text-sm text-foreground-muted">Generate keys, sign a message, and verify the signature.</p>
          </div>

          <StepFlow
            steps={[{ label: "Generate keys" }, { label: "Sign" }, { label: "Verify" }]}
            current={signStep}
          />

          <div className="flex flex-wrap items-end gap-3">
            <SelectField
              label="Algorithm"
              id="signAlgo"
              value={signAlgo}
              onChange={(e) => setSignAlgo(e.target.value)}
              className="min-w-[180px]"
            >
              <option>ML-DSA-44</option>
              <option>ML-DSA-65</option>
              <option>ML-DSA-87</option>
            </SelectField>
            <Button onClick={generateSign} loading={busy}>
              Generate keypair
            </Button>
            <Button variant="secondary" disabled={busy} onClick={runSign}>
              Sign message
            </Button>
            <Button variant="secondary" disabled={busy} onClick={runVerify}>
              Verify
            </Button>
          </div>

          <TextareaField
            label="Message"
            id="message"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div className="space-y-3">
            <CodePanel title="Keypair" data={signKeys} />
            <CodePanel title="Signature result" data={signed} />
            <CodePanel title="Verification result" data={verified} />
          </div>

          {verified && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium ${
                verified.verified
                  ? "border-success/30 bg-success-soft text-success"
                  : "border-danger/30 bg-danger-soft text-danger"
              }`}
            >
              {verified.verified ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              Signature {verified.verified ? "valid" : "invalid"}
            </div>
          )}

          <CopyTextarea label="Signature (base64)" value={signatureB64} onChange={setSignatureB64} rows={2} />
        </Card>
      )}
    </div>
  );
}
