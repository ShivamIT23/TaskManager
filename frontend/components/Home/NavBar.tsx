import Link from "next/link";
import { ListTodo } from "lucide-react";
import { Button } from "../ui/button";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <ListTodo className="h-4 w-4" />
          </span>
          <span className="text-lg tracking-tight">TaskSignOff</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <Link href="/features" className="hover:text-slate-900 transition-colors">
            Features
          </Link>
          <Link href="/pricing" className="hover:text-slate-900 transition-colors">
            Pricing
          </Link>
          <Link href="/security" className="hover:text-slate-900 transition-colors">
            Security &amp; RBAC
          </Link>
          <Link href="/dashboard" className="hover:text-slate-900 transition-colors">
            Workspace
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-slate-700 hover:text-slate-900">
              Login
            </Button>
          </Link>
          <Link href="/signup">
            <Button size="sm" className="bg-slate-900 text-white hover:bg-slate-800">
              Start Free Org
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
