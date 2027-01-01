import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import { SITE_CONFIG } from "@taskShivManager/lib/siteConfig";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms governing the use of ${SITE_CONFIG.name} workspaces, subscriptions, and accounts.`,
  alternates: { canonical: "/terms" },
};

const LAST_UPDATED = "January 2, 2027";

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172B]">
      <Navbar />
      <main className="flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-[#0F172B]">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: {LAST_UPDATED}
          </p>

          <div className="mt-10 space-y-8 text-base leading-relaxed text-slate-700">
            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                1. Acceptance of terms
              </h2>
              <p className="mt-3">
                By creating an account, registering an organization, or using{" "}
                {SITE_CONFIG.name}, you agree to these Terms of Service and our{" "}
                <Link href="/privacy" className="font-medium text-[#1447E6] hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                2. Accounts &amp; organization workspaces
              </h2>
              <p className="mt-3">
                You are responsible for keeping your login credentials secure
                and for all activity occurring under your account. Organization
                Owners and Admins are responsible for managing member roles,
                invite codes, and access permissions within their workspace.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                3. Acceptable use
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>Do not use the service for unlawful, harmful, or fraudulent activity.</li>
                <li>Do not attempt to bypass tenant isolation, RBAC checks, or rate limits.</li>
                <li>Do not disrupt, probe, or overload platform infrastructure.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                4. Plans, billing &amp; cancellations
              </h2>
              <p className="mt-3">
                Paid plans (Growth at $19/month and Business at $50/month) are
                billed flat per organization on the selected billing cycle. You
                may cancel or change plans at any time; refund eligibility is
                covered in our{" "}
                <Link
                  href="/refund-policy"
                  className="font-medium text-[#1447E6] hover:underline"
                >
                  Refund Policy
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                5. Ownership of your content
              </h2>
              <p className="mt-3">
                You retain all rights to the tasks, descriptions, comments, and
                organization data you submit to {SITE_CONFIG.name}. You grant us
                a limited license to store and process that content solely to
                operate the service for your team.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                6. Availability &amp; liability
              </h2>
              <p className="mt-3">
                The service is provided as-is and as-available. To the fullest
                extent permitted by law, {SITE_CONFIG.name} and its creator are
                not liable for indirect, incidental, or consequential damages
                arising from use of the platform.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">7. Contact</h2>
              <p className="mt-3">
                Questions about these terms can be sent to{" "}
                <a
                  href="mailto:support@opnixlabs.com"
                  className="font-medium text-[#1447E6] hover:underline"
                >
                  support@opnixlabs.com
                </a>
                .
              </p>
            </section>
          </div>

          <div className="mt-12 flex flex-wrap gap-5 border-t border-slate-200 pt-6 text-sm">
            <Link href="/privacy" className="font-medium text-[#1447E6] hover:underline">
              Privacy Policy
            </Link>
            <Link
              href="/refund-policy"
              className="font-medium text-[#1447E6] hover:underline"
            >
              Refund Policy
            </Link>
            <Link href="/pricing" className="font-medium text-[#1447E6] hover:underline">
              Pricing
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
