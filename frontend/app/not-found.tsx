import Link from "next/link";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import { Button } from "@taskShivManager/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172B]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
        <div className="max-w-md text-center">
          <p className="font-mono text-sm font-semibold text-[#1447E6]">404</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172B]">
            Page not found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            The page you are looking for does not exist or may have moved.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/">
              <Button className="bg-[#1447E6] text-white hover:bg-[#1139bc]">
                Back to home
              </Button>
            </Link>
            <Link href="/features">
              <Button variant="outline">View features</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
