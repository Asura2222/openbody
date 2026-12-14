import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How OpenBody handles account data, wearable summaries, sync metadata and the AI clients you choose to connect.",
  alternates: { canonical: "/legal/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="13 December 2026"
      summary={
        <>
          <strong className="text-plum">The short version:</strong> OpenBody keeps
          raw wearable samples on your Mac and syncs daily summaries so your
          dashboard and AI link work. We do not sell your data or run ads. You
          can export or delete your synced data at any time. The AI clients you
          connect receive what you send them.
        </>
      }
    >
      <section>
        <h2>1. Scope</h2>
        <p>
          This policy explains what the hosted OpenBody service handles. The OpenBody
          Helper runs on your Mac and is part of the same project. This policy
          does not cover the AI client, strap manufacturer, or other apps you
          choose to use.
        </p>
      </section>

      <section>
        <h2>2. What we collect</h2>
        <ul>
          <li>
            <strong>Account data:</strong> your email address, sign-in
            identifiers, and authentication metadata, handled through Clerk.
          </li>
          <li>
            <strong>Wearable summaries:</strong> the daily metrics, sleep
            sessions, and workouts the Helper sends to the hosted API. These are
            summaries, not the raw sensor stream.
          </li>
          <li>
            <strong>Sync and access data:</strong> last-sync timestamps, data
            freshness, and token metadata needed to keep the link working.
          </li>
          <li>
            <strong>Support messages:</strong> anything you send us when asking
            for help.
          </li>
          <li>
            <strong>Waitlist:</strong> if you join the first-1,000 list, we store
            the email address you submit so we can send one beta invitation.
            We do not add you to a newsletter or sell the address.
          </li>
        </ul>
        <p>
          Raw heart-rate, motion, and other sensor samples are intended to stay
          in the Helper’s local store on your Mac. If that changes, we will say
          so clearly and ask first.
        </p>
      </section>

      <section>
        <h2>3. Why we use it</h2>
        <p>
          To authenticate you, store and display your summaries, serve the
          read-only MCP endpoint, test and troubleshoot the connection, secure
          the service, and understand whether the beta works. We do not use your
          health data for advertising or sell it.
        </p>
      </section>

      <section>
        <h2>4. Who processes it</h2>
        <p>
          We use service providers to run OpenBody: Clerk for authentication, Convex
          for the database, and Vercel for hosting. They process data on our
          behalf. When you connect an AI client (for example ChatGPT, Claude, or
          Cursor), that client receives the data you ask it to read, and its own
          terms and privacy policy apply.
        </p>
        <p>
          We may disclose data if the law requires it, or to protect the
          service, our users, or someone’s safety. We do not sell personal data
          or share it with data brokers.
        </p>
      </section>

      <section>
        <h2>5. Health data and sensitive information</h2>
        <p>
          Wearable data can reveal health information. Treat it as sensitive.
          OpenBody is a personal wellness tool, not a HIPAA-covered entity or a
          clinical record system. Do not use it to store records you are
          legally required to protect.
        </p>
      </section>

      <section>
        <h2>6. Retention and deletion</h2>
        <p>
          We keep your account and synced summaries while your account is
          active, and for a short period afterward for backups and security.
          You can delete synced summaries from Settings. Deleting them removes
          the summaries from the live database; backups and logs may take a
          little longer to age out. Closing your account removes the account
          record, subject to the same short backup window. Waitlist addresses
          stay until the beta invitation is sent or you ask us to remove them.
        </p>
      </section>

      <section>
        <h2>7. Security</h2>
        <p>
          Data is encrypted in transit. Access to the hosted data is limited by
          account sign-in and service tokens. No system is perfectly secure, so
          use a strong, unique password and keep your MCP token private.
        </p>
      </section>

      <section>
        <h2>8. Your choices</h2>
        <ul>
          <li>Export your synced summaries as JSON from Settings.</li>
          <li>Delete synced summaries from Settings.</li>
          <li>Disconnect an AI client by removing its token or access.</li>
          <li>
            Ask us for a copy, correction, or deletion of account data by
            replying to your beta invitation.
          </li>
        </ul>
        <p>
          Depending on where you live, you may have additional rights under
          local privacy law. We will honour requests the law requires.
        </p>
      </section>

      <section>
        <h2>9. Children</h2>
        <p>
          OpenBody is for adults. Do not use it if you are under 18. If we learn that
          an account belongs to a child, we will close it.
        </p>
      </section>

      <section>
        <h2>10. International processing</h2>
        <p>
          Our providers may process data in the United States and other
          countries. By using OpenBody, you understand that data may be handled
          outside your country, subject to the providers’ safeguards.
        </p>
      </section>

      <section>
        <h2>11. Changes</h2>
        <p>
          We may update this policy as the beta changes. Material changes will
          be surfaced in the app, and the date at the top shows the current
          version.
        </p>
      </section>

      <section>
        <h2>12. Contact</h2>
        <p>
          Privacy questions: reply to the email that invited you to the beta, or
          use the contact shown in your invitation. See also our{" "}
          <Link className="underline decoration-line-strong underline-offset-2" href="/legal/terms">
            Terms of use
          </Link>
          .
        </p>
      </section>
    </LegalPage>
  );
}
