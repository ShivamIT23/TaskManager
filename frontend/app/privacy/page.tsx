import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import { SITE_CONFIG } from "@taskShivManager/lib/siteConfig";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_CONFIG.name} collects, uses, isolates, and protects organization and user data.`,
  alternates: { canonical: "/privacy" },
};

const LAST_UPDATED = "January 2, 2027";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172B]">
      <Navbar />
      <main className="flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-[#0F172B]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: {LAST_UPDATED}
          </p>

          <div className="mt-10 space-y-8 text-base leading-relaxed text-slate-700">
            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                1. Information we collect
              </h2>
              <p className="mt-3">
                When you create an organization or join a workspace on{" "}
                {SITE_CONFIG.name}, we collect your name, username, work email
                address, job title, hashed password, organization details, and
                the tasks, subtasks, comments, notifications, and audit logs you
                create inside the service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                2. How we use your information
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>Provide and operate your isolated organization workspace.</li>
                <li>Enforce role-based access control (RBAC) and approval rules.</li>
                <li>Send workspace invitations, task assignment alerts, and service emails.</li>
                <li>Maintain audit logs for security and accountability within your organization.</li>
                <li>Detect abuse, rate-limit authentication attempts, and keep the platform reliable.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                3. Multi-tenant data isolation &amp; security
              </h2>
              <p className="mt-3">
                Every task, member record, invitation, notification, and audit
                log is strictly scoped to your organization. Passwords are
                salted and hashed with bcrypt, API sessions use expiring JWTs,
                and real-time Socket.IO channels verify authentication and role
                permissions before broadcasting updates.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                4. Data sharing &amp; third-party processors
              </h2>
              <p className="mt-3">
                We do not sell your personal information. We only share data with
                infrastructure providers needed to run {SITE_CONFIG.name} (such
                as cloud hosting, managed database storage, and optional SMTP
                email delivery), or when required by law.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                5. Data retention &amp; your rights
              </h2>
              <p className="mt-3">
                We retain account and workspace data for as long as your
                organization remains active. Organization Owners can deactivate
                members or manage workspace settings directly. To request data
                export or deletion, contact us at{" "}
                <a
                  href="mailto:support@opnixlabs.com"
                  className="font-medium text-[#1447E6] hover:underline"
                >
                  support@opnixlabs.com
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#0F172B]">
                6. Changes to this policy
              </h2>
              <p className="mt-3">
                If we make material changes to this Privacy Policy, we will
                update the date at the top of this page.
              </p>
            </section>
          </div>

          <div className="mt-12 flex flex-wrap gap-5 border-t border-slate-200 pt-6 text-sm">
            <Link href="/terms" className="font-medium text-[#1447E6] hover:underline">
              Terms of Service
            </Link>
            <Link
              href="/refund-policy"
              className="font-medium text-[#1447E6] hover:underline"
            >
              Refund Policy
            </Link>
            <Link href="/security" className="font-medium text-[#1447E6] hover:underline">
              Security &amp; RBAC
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
