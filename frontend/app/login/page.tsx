"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ListTodo, Loader2 } from "lucide-react";
import { Button } from "@taskShivManager/components/ui/button";
import { Input } from "@taskShivManager/components/ui/input";
import { Label } from "@taskShivManager/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@taskShivManager/components/ui/card";
import { apiFetch } from "@taskShivManager/lib/api";
import {
  AuthUser,
  Organization,
  useAuthStore,
} from "@taskShivManager/store/authStore";

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    orgSlug: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const data = await apiFetch<{
        token: string;
        user: AuthUser;
        organization: Organization;
        permissions: string[];
      }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      setSession(data);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid email/username or password"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="absolute left-4 top-4 md:left-8 md:top-8">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
      </Link>

      <Link href="/" className="mb-6 flex items-center gap-2 font-bold text-slate-900">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
          <ListTodo className="h-5 w-5" />
        </span>
        <span className="text-xl tracking-tight">TaskSignOff</span>
      </Link>

      <Card className="w-full max-w-md border-slate-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">Sign in to your organization</CardTitle>
          <CardDescription>
            Enter your work email or username and password to access your workspace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="identifier">Work Email or Username</Label>
              <Input
                id="identifier"
                value={formData.identifier}
                onChange={(e) => {
                  setError("");
                  setFormData((prev) => ({ ...prev, identifier: e.target.value }));
                }}
                type="text"
                placeholder="you@company.com"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                value={formData.password}
                onChange={(e) => {
                  setError("");
                  setFormData((prev) => ({ ...prev, password: e.target.value }));
                }}
                type="password"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="orgSlug" className="text-slate-600">
                Organization Slug{" "}
                <span className="text-xs font-normal text-slate-400">
                  (optional — if username exists in multiple orgs)
                </span>
              </Label>
              <Input
                id="orgSlug"
                value={formData.orgSlug}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, orgSlug: e.target.value }))
                }
                type="text"
                placeholder="acme-corp"
              />
            </div>

            {error && (
              <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </div>
            )}

            <Button
              className="w-full bg-slate-900 text-white hover:bg-slate-800"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-center text-sm text-slate-600">
          <p>
            Need a new workspace?{" "}
            <Link href="/signup" className="font-semibold text-blue-700 hover:underline">
              Create Organization
            </Link>
          </p>
          <p className="text-xs">
            Have an invite code?{" "}
            <Link href="/signup?mode=join" className="font-medium text-slate-800 underline">
              Join an existing organization
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
