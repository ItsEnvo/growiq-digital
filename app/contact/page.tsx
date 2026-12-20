import { Suspense } from "react";
import PageShell from "../components/PageShell";
import ContactClient from "./ContactClient";

export const metadata = {
  title: "Contact | GrowIQ Digital",
  description: "Tell us the job you would otherwise hire for. We will reply with the fastest next step.",
};

export default function ContactPage() {
  return (
    <PageShell>
      <main style={{ position: "relative", zIndex: 2, padding: "140px 24px 60px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <Suspense fallback={null}>
            <ContactClient />
          </Suspense>
        </div>
      </main>
    </PageShell>
  );
}
