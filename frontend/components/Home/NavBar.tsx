import Link from "next/link";
import { Button } from "../ui/button";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center"
          aria-label="TaskSignoff home"
        >
          <img
            src="/tasksignoff-logo-light.svg"
            alt="TaskSignoff"
            width={156}
            height={32}
            className="h-8 w-auto"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-5 text-sm font-medium text-slate-600 sm:gap-8"
        >
          <Link href="/features" className="hover:text-[#0F172B] transition-colors">
            Features
          </Link>
          <Link href="/pricing" className="hover:text-[#0F172B] transition-colors">
            Pricing
          </Link>
          <Link href="/security" className="hover:text-[#0F172B] transition-colors">
            Security
          </Link>
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <Link
            href="/login"
            className="text-sm font-medium text-slate-600 hover:text-[#0F172B] transition-colors"
          >
            Log in
          </Link>
          <Link href="/signup">
            <Button
              size="sm"
              className="bg-[#1447E6] text-white hover:bg-[#1139bc]"
            >
              Create workspace
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
