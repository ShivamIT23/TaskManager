import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import { SITE_CONFIG } from "@taskShivManager/lib/siteConfig";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `Subscription cancellation and refund terms for ${SITE_CONFIG.name} paid plans.`,
  alternates: { canonical: "/refund-policy" },
};

const LAST_UPDATED = "January 2, 2027";

export default function RefundPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172B]">
      <Navbar />
      <main className="flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-[#0F172B]">
            Refund Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: {LAST_UPDATED}
          </p>

          <div className="mt-10 space-y-8 text-base leading-relaxed text-slate-700">
            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                1. Free Starter plan
              </h2>
              <p className="mt-3">
                The Starter plan is free for up to 5 active members. No payment
                method is required and no refunds apply to free workspaces.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                2. 14-day refund window for paid plans
              </h2>
              <p className="mt-3">
                If you upgrade to Growth ($19/month) or Business ($50/month) and
                are not satisfied, you can request a full refund within{" "}
                <strong className="font-semibold text-[#0F172B]">
                  14 days
                </strong>{" "}
                of your initial subscription charge.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                3. Renewals &amp; cancellations
              </h2>
              <p className="mt-3">
                You may cancel your subscription at any time to stop future
                renewals. After cancellation, your organization retains paid
                features until the end of the current billing period. Partial
                billing periods after the initial 14-day window are generally
                non-refundable unless there was a billing error or duplicate
                charge.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                4. Billing errors &amp; duplicate charges
              </h2>
              <p className="mt-3">
                If you were billed incorrectly or charged twice for the same
                organization and billing period, we will refund the erroneous
                amount in full.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                5. How to request a refund
              </h2>
              <p className="mt-3">
                Email{" "}
                <a
                  href="mailto:support@opnixlabs.com"
                  className="font-medium text-[#1447E6] hover:underline"
                >
                  support@opnixlabs.com
                </a>{" "}
                from your Organization Owner email address with your workspace
                name and invoice date. Approved refunds are processed back to
                the original payment method within 5–10 business days.
              </p>
            </section>
          </div>

          <div className="mt-12 flex flex-wrap gap-5 border-t border-slate-200 pt-6 text-sm">
            <Link href="/pricing" className="font-medium text-[#1447E6] hover:underline">
              Pricing
            </Link>
            <Link href="/terms" className="font-medium text-[#1447E6] hover:underline">
              Terms of Service
            </Link>
            <Link href="/privacy" className="font-medium text-[#1447E6] hover:underline">
              Privacy Policy
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
