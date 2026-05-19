import { CryptoLabClient } from "@/components/CryptoLabClient";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata = { title: "Crypto lab" };

export default function LabPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Interoperability"
        title="Crypto lab"
        description="Experiment with ML-KEM encapsulation and ML-DSA signatures. Operations are logged to the audit trail when keys are persisted."
      />
      <CryptoLabClient />
    </div>
  );
}
