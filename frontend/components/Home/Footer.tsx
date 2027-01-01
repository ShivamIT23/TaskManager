import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  INTERNAL_LINKS,
  PORTFOLIO_PROJECTS,
  SITE_CONFIG,
} from "@taskShivManager/lib/siteConfig";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center" aria-label={`${SITE_CONFIG.name} home`}>
              <img
                src="/tasksignoff-logo-light.svg"
                alt={SITE_CONFIG.name}
                width={156}
                height={32}
                className="h-8 w-auto"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              Multi-tenant organization task management with granular RBAC,
              approval workflows, real-time Socket.IO collaboration, audit logs,
              and executive analytics.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {INTERNAL_LINKS.product.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-slate-900 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Workspace</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {INTERNAL_LINKS.workspace.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-slate-900 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {INTERNAL_LINKS.account.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-slate-900 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interlinking: More Projects by Creator */}
        <div className="mt-12 border-t border-slate-200 pt-8">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            More Projects &amp; Ecosystem by {SITE_CONFIG.author}
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PORTFOLIO_PROJECTS.map((project) => (
              <a
                key={project.name}
                href={project.url}
                target={project.url.startsWith("http") ? "_blank" : undefined}
                rel={project.url.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                    {project.name}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-700" />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {project.description}
                </p>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; {CURRENT_YEAR} {SITE_CONFIG.name}. Built by{" "}
            <a
              href={SITE_CONFIG.authorGithub}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-700 hover:underline"
            >
              {SITE_CONFIG.author}
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-slate-900">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-slate-900">
              Terms
            </Link>
            <Link href="/refund-policy" className="hover:text-slate-900">
              Refund Policy
            </Link>
            <Link href="/security" className="hover:text-slate-900">
              Security
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
