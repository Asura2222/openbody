import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "OpenBody’s beta terms: a wellness tool, not a medical device, with no medical advice and no subscription.",
  alternates: { canonical: "/legal/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated="13 December 2026"
      summary={
        <>
          <strong className="text-plum">The short version:</strong> OpenBody is a
          private, personal wellness data tool. It is not a medical device and
          does not give medical advice. Use it at your own risk, do not rely on
          it in an emergency, and talk to a clinician about anything that
          matters. You own your data; you can export or delete it.
        </>
      }
    >
      <section>
        <h2>1. Agreement</h2>
        <p>
          These terms are between you and the person or team operating the OpenBody
          beta (“OpenBody”, “we”, “us”). By creating an account, checking
          the acceptance box, or using OpenBody, you agree to these terms and to our{" "}
          <Link className="underline decoration-line-strong underline-offset-2" href="/legal/privacy">
            Privacy Policy
          </Link>
          . If you do not agree, do not use OpenBody.
        </p>
      </section>

      <section>
        <h2>2. What OpenBody is — and is not</h2>
        <p>
          OpenBody links a wearable strap to a dashboard and a read-only MCP
          endpoint so that AI tools you choose can read summaries of your own
          data. OpenBody is a wellness and self-tracking tool.
        </p>
        <ul>
          <li>
            <strong>Not a medical device.</strong> OpenBody is not cleared,
            approved, or certified by any regulator as a medical device.
          </li>
          <li>
            <strong>Not medical advice.</strong> Scores, trends, summaries, and
            anything an AI writes using OpenBody are informational only. They are
            not diagnosis, treatment, or a substitute for a qualified
            professional.
          </li>
          <li>
            <strong>Not for emergencies.</strong> Do not use OpenBody to detect,
            monitor, or respond to a medical emergency. Call your local
            emergency number.
          </li>
          <li>
            <strong>Not a clinical record.</strong> OpenBody is not a HIPAA-covered
            system or a designated health record. Do not use it as one.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Eligibility and your account</h2>
        <p>
          You must be at least 18 years old and able to enter into a contract.
          Keep your sign-in credentials private. You are responsible for
          activity under your account and for the AI clients you connect.
        </p>
      </section>

      <section>
        <h2>4. Your data and permission</h2>
        <p>
          You keep ownership of your data. You give us permission to store,
          process, and transmit the daily summaries you sync, and to share them
          with an AI client only when you connect it or send it data. Raw
          wearable samples are intended to stay on your Mac; OpenBody stores the
          summaries needed to run the dashboard and MCP endpoint.
        </p>
        <p>
          You are responsible for the data you sync and for making sure you have
          the right to use it. Do not upload someone else’s health data without
          their permission.
        </p>
      </section>

      <section>
        <h2>5. Acceptable use</h2>
        <ul>
          <li>Do not use OpenBody to break the law or infringe someone’s rights.</li>
          <li>Do not attempt to access another person’s account or data.</li>
          <li>
            Do not probe, overload, or bypass the security or rate limits of the
            service.
          </li>
          <li>
            Do not present OpenBody output as medical advice or as a diagnosis to
            another person.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Beta; changes and availability</h2>
        <p>
          OpenBody is an early beta. Features may change, break, or be
          removed. We may suspend or end the beta, or your access, at any time.
          We do not promise any uptime, data retention period, or continued
          availability. Export anything you need to keep.
        </p>
      </section>

      <section>
        <h2>7. No warranty</h2>
        <p>
          OpenBody is provided “as is” and “as available”, without warranties of any
          kind, express or implied, including merchantability, fitness for a
          particular purpose, accuracy, and non-infringement. Wearable data can
          be wrong, incomplete, delayed, or misread. You are responsible for
          verifying anything important.
        </p>
      </section>

      <section>
        <h2>8. Limitation of liability</h2>
        <p>
          To the maximum extent allowed by law, OpenBody and the people who operate
          it will not be liable for indirect, incidental, special,
          consequential, exemplary, or punitive damages, or for lost data,
          lost profits, personal injury, or health outcomes arising from your
          use of OpenBody. To the maximum extent allowed by law, the total
          liability for all claims relating to OpenBody will not exceed the amount
          you paid us in the twelve months before the claim (which may be zero
          during the free beta).
        </p>
        <p>
          Some jurisdictions do not allow certain limitations. In those places,
          the limits apply only to the extent the law allows.
        </p>
      </section>

      <section>
        <h2>9. Indemnity</h2>
        <p>
          You agree to indemnify and hold harmless the OpenBody operators from claims
          and costs arising from your use of OpenBody, the data you sync, or your
          breach of these terms, to the extent the law allows.
        </p>
      </section>

      <section>
        <h2>10. Open source and third parties</h2>
        <p>
          OpenBody’s code is released under the AGPL-3.0. The license covers the
          code, not these hosted terms or the OpenBody name. OpenBody relies on third
          parties such as Clerk, Convex, and Vercel, and can connect to AI
          clients you choose. Their terms and privacy policies also apply. OpenBody
          is not affiliated with or endorsed by any wearable manufacturer.
        </p>
      </section>

      <section>
        <h2>11. Governing law and disputes</h2>
        <p>
          These terms are governed by the laws that apply where the OpenBody
          operator is based, without regard to conflict-of-law rules. Before
          filing a claim, contact us and give us a chance to resolve it
          informally.
        </p>
      </section>

      <section>
        <h2>12. Changes to these terms</h2>
        <p>
          We may update these terms as the beta changes. If a change is
          material, we will ask you to acknowledge the new version in the app.
          The date at the top of this page shows the current version.
        </p>
      </section>

      <section>
        <h2>13. Contact</h2>
        <p>
          Questions about these terms: email{" "}
          <a className="underline decoration-line-strong underline-offset-2" href="mailto:win@talentos.so">
            win@talentos.so
          </a>
          . Do not send urgent medical questions.
        </p>
      </section>
    </LegalPage>
  );
}
